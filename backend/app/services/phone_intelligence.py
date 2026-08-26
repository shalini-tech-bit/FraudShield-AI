import logging
import httpx
import phonenumbers
from phonenumbers import geocoder, carrier, NumberParseException, PhoneNumberType
from app.config import settings
from app.schemas.phone import PhoneAnalysisResponse, LocationMetadata

logger = logging.getLogger("fraudshield.phone_intelligence")

def map_phone_number_type(num_type: PhoneNumberType) -> str:
    mapping = {
        PhoneNumberType.MOBILE: "MOBILE",
        PhoneNumberType.FIXED_LINE: "FIXED_LINE",
        PhoneNumberType.FIXED_LINE_OR_MOBILE: "FIXED_LINE_OR_MOBILE",
        PhoneNumberType.TOLL_FREE: "TOLL_FREE",
        PhoneNumberType.PREMIUM_RATE: "PREMIUM_RATE",
        PhoneNumberType.SHARED_COST: "SHARED_COST",
        PhoneNumberType.VOIP: "VOIP",
        PhoneNumberType.PERSONAL_NUMBER: "PERSONAL_NUMBER",
        PhoneNumberType.PAGER: "PAGER",
        PhoneNumberType.UAN: "UAN",
        PhoneNumberType.VOICEMAIL: "VOICEMAIL",
        PhoneNumberType.UNKNOWN: "UNKNOWN"
    }
    return mapping.get(num_type, "UNKNOWN")

async def analyze_phone_number(raw_phone: str) -> PhoneAnalysisResponse:
    warnings = []
    cleaned_input = raw_phone.strip()

    if not cleaned_input:
        return PhoneAnalysisResponse(
            phone_number=raw_phone,
            valid=False,
            country="Unknown",
            country_code="UN",
            calling_code="",
            national_format="",
            international_format="",
            line_type="INVALID",
            carrier="Unknown",
            source="FraudShield Phone Validator",
            provider_configured=False,
            confidence="LOW (Empty Input)",
            location_info=LocationMetadata(
                associated_location="Unknown",
                disclaimer="Associated / Provider-reported location. Does NOT represent current physical or live GPS location."
            ),
            warnings=["Phone number string is empty."]
        )

    # 1. Parsing with Google libphonenumber
    try:
        # Default region "IN" if + is missing
        default_region = None if cleaned_input.startswith("+") else "IN"
        parsed_num = phonenumbers.parse(cleaned_input, default_region)
    except NumberParseException as e:
        return PhoneAnalysisResponse(
            phone_number=cleaned_input,
            valid=False,
            country="Unknown",
            country_code="UN",
            calling_code="",
            national_format=cleaned_input,
            international_format=cleaned_input,
            line_type="INVALID",
            carrier="Unknown",
            source="Google libphonenumber",
            provider_configured=False,
            confidence="LOW (Malformed E.164 Structure)",
            location_info=LocationMetadata(
                associated_location="Unknown",
                disclaimer="Associated / Provider-reported location. Does NOT represent current physical or live GPS location."
            ),
            warnings=[f"Number parse exception: {str(e)}"]
        )

    is_valid = phonenumbers.is_valid_number(parsed_num)
    is_possible = phonenumbers.is_possible_number(parsed_num)

    if not is_possible or not is_valid:
        warnings.append("Phone number fails standard ITU E.164 validity check.")

    country_code = phonenumbers.region_code_for_number(parsed_num) or "UN"
    calling_code = f"+{parsed_num.country_code}"
    country_name = geocoder.description_for_number(parsed_num, "en") or "Unknown"
    
    national_fmt = phonenumbers.format_number(parsed_num, phonenumbers.PhoneNumberFormat.NATIONAL)
    international_fmt = phonenumbers.format_number(parsed_num, phonenumbers.PhoneNumberFormat.INTERNATIONAL)
    e164_fmt = phonenumbers.format_number(parsed_num, phonenumbers.PhoneNumberFormat.E164)

    raw_line_type = phonenumbers.number_type(parsed_num)
    line_type_str = map_phone_number_type(raw_line_type)

    offline_carrier_name = carrier.name_for_number(parsed_num, "en")
    
    carrier_result = offline_carrier_name if offline_carrier_name else "Not available via ITU registry"
    source_result = "Google libphonenumber (Offline ITU Registry)"
    confidence_result = "HIGH (Verified E.164 Syntax)" if is_valid else "LOW (Invalid Number)"

    api_key = settings.PHONE_LOOKUP_API_KEY.strip()
    is_provider_configured = bool(api_key and api_key != "your_api_key_here")

    # 2. External Provider Lookup (if API key is configured)
    if is_provider_configured:
        try:
            async with httpx.AsyncClient(timeout=6.0) as client:
                url = f"https://phonevalidation.abstractapi.com/v1/?api_key={api_key}&phone={e164_fmt}"
                res = await client.get(url)

                if res.status_code == 200:
                    data = res.json()
                    is_valid = data.get("valid", is_valid)
                    line_type_str = str(data.get("type") or line_type_str).upper()
                    
                    carrier_val = data.get("carrier")
                    if isinstance(carrier_val, str) and carrier_val.strip():
                        carrier_result = carrier_val.strip()
                    elif isinstance(carrier_val, dict) and carrier_val.get("name"):
                        carrier_result = carrier_val.get("name").strip()
                    
                    if data.get("location"):
                        country_name = str(data.get("location"))
                    elif isinstance(data.get("country"), dict) and data.get("country", {}).get("name"):
                        country_name = data.get("country", {}).get("name")
                    
                    source_result = "AbstractAPI Live Phone Validation"
                    confidence_result = "HIGH (Live Network Verified)"
                elif res.status_code == 401:
                    warnings.append("Provider API key authentication failed (401 Unauthorized).")
                elif res.status_code == 429:
                    warnings.append("Provider API rate limit exceeded (429 Too Many Requests).")
                else:
                    warnings.append(f"Provider API returned HTTP status {res.status_code}.")
        except httpx.TimeoutException:
            warnings.append("Provider API request timed out (6.0s limit). Fallback to ITU registry.")
        except Exception as ex:
            warnings.append(f"Provider connection error: {str(ex)}")
    else:
        warnings.append("Provider API key not configured. Showing verified E.164 parsing metadata without live lookup.")

    return PhoneAnalysisResponse(
        phone_number=international_fmt,
        valid=is_valid,
        country=country_name,
        country_code=country_code,
        calling_code=calling_code,
        national_format=national_fmt,
        international_format=international_fmt,
        line_type=line_type_str,
        carrier=carrier_result,
        source=source_result,
        provider_configured=is_provider_configured,
        confidence=confidence_result,
        location_info=LocationMetadata(
            associated_location=country_name,
            disclaimer="Associated / Provider-reported location. Does NOT represent current physical or live GPS location."
        ),
        warnings=warnings
    )
