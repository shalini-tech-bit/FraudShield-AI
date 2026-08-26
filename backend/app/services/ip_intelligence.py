import ipaddress
import logging
from abc import ABC, abstractmethod
from typing import Optional, Dict, Any
import httpx

from app.config import settings
from app.schemas.ip_intelligence import IpAnalysisResponse

logger = logging.getLogger("fraudshield.ip_intelligence")

DISCLAIMER_TEXT = "IP geolocation is approximate and does not establish physical presence."

class IPGeoProvider(ABC):
    @abstractmethod
    async def lookup_ip(self, ip_str: str, version_str: str) -> IpAnalysisResponse:
        pass

class HTTPGeoProvider(IPGeoProvider):
    async def lookup_ip(self, ip_str: str, version_str: str) -> IpAnalysisResponse:
        api_key = settings.IP_GEO_API_KEY.strip()
        provider_name = settings.IP_GEO_PROVIDER.lower()
        
        is_configured = bool(api_key and api_key != "your_api_key_here")

        if not is_configured:
            return create_unconfigured_ip_response(ip_str, version_str)

        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                url = f"http://ip-api.com/json/{ip_str}"
                res = await client.get(url)
                if res.status_code == 200:
                    data = res.json()
                    if data.get("status") == "success":
                        return IpAnalysisResponse(
                            ip_address=ip_str,
                            version=version_str,
                            valid=True,
                            country=data.get("country", "Unknown"),
                            country_code=data.get("countryCode", "N/A"),
                            region=data.get("regionName", "Unknown"),
                            city=data.get("city", "Unknown"),
                            latitude=float(data["lat"]) if "lat" in data else None,
                            longitude=float(data["lon"]) if "lon" in data else None,
                            timezone=data.get("timezone", "UTC"),
                            isp=data.get("isp", "Unknown ISP"),
                            organization=data.get("org", "Unknown Org"),
                            asn=data.get("as", "N/A"),
                            source=f"Live Provider ({provider_name})",
                            confidence=0.90,
                            warnings=[],
                            provider_configured=True,
                            disclaimer=DISCLAIMER_TEXT
                        )
                return create_unconfigured_ip_response(ip_str, version_str, [f"Provider error: status code {res.status_code}"])
        except httpx.TimeoutException:
            return create_unconfigured_ip_response(ip_str, version_str, ["IP geolocation provider request timed out (4.0s limit)."])
        except Exception as e:
            logger.error(f"IP Geo Lookup Error: {e}")
            return create_unconfigured_ip_response(ip_str, version_str, [f"IP lookup exception: {str(e)}"])

class MockIPGeoProvider(IPGeoProvider):
    async def lookup_ip(self, ip_str: str, version_str: str) -> IpAnalysisResponse:
        return create_mock_ip_response(ip_str, version_str)

def create_unconfigured_ip_response(ip_str: str, version_str: str, extra_warnings: Optional[list] = None) -> IpAnalysisResponse:
    warnings = ["IP geolocation provider not configured. Configure IP_GEO_API_KEY in backend/.env for live geolocation feeds."]
    if extra_warnings:
        warnings.extend(extra_warnings)

    return IpAnalysisResponse(
        ip_address=ip_str,
        version=version_str,
        valid=True,
        country="Associated Location",
        country_code="N/A",
        region="Approximate Region",
        city="Approximate Location",
        latitude=None,
        longitude=None,
        timezone="UTC",
        isp="Associated Network Infrastructure",
        organization="Network Gateway",
        asn="N/A",
        source="FraudShield Unconfigured State",
        confidence=0.50,
        warnings=warnings,
        provider_configured=False,
        disclaimer=DISCLAIMER_TEXT
    )

def create_mock_ip_response(ip_str: str, version_str: str) -> IpAnalysisResponse:
    return IpAnalysisResponse(
        ip_address=ip_str,
        version=version_str,
        valid=True,
        country="India",
        country_code="IN",
        region="Delhi NCR",
        city="New Delhi",
        latitude=28.6139,
        longitude=77.2090,
        timezone="Asia/Kolkata",
        isp="Airtel Broadband Infrastructure",
        organization="Bharti Airtel Ltd",
        asn="AS24560",
        source="Mock Provider (Test Engine)",
        confidence=0.92,
        warnings=[],
        provider_configured=True,
        disclaimer=DISCLAIMER_TEXT
    )

async def analyze_ip_intelligence(raw_ip: str) -> IpAnalysisResponse:
    cleaned = raw_ip.strip()
    
    if not cleaned:
        return IpAnalysisResponse(
            ip_address=raw_ip,
            version="Invalid",
            valid=False,
            country="Location unavailable",
            region="Location unavailable",
            city="Location unavailable",
            isp="N/A",
            organization="N/A",
            source="FraudShield IP Validator",
            confidence=0.0,
            warnings=["IP address parameter is required and cannot be empty."],
            provider_configured=False,
            disclaimer=DISCLAIMER_TEXT
        )

    try:
        ip_obj = ipaddress.ip_address(cleaned)
        version_str = "IPv4" if ip_obj.version == 4 else "IPv6"
    except ValueError:
        return IpAnalysisResponse(
            ip_address=cleaned,
            version="Invalid",
            valid=False,
            country="Location unavailable",
            region="Location unavailable",
            city="Location unavailable",
            isp="N/A",
            organization="N/A",
            source="FraudShield IP Validator",
            confidence=0.0,
            warnings=["Invalid IPv4/IPv6 address format."],
            provider_configured=False,
            disclaimer=DISCLAIMER_TEXT
        )

    provider_name = settings.IP_GEO_PROVIDER.lower()
    api_key = settings.IP_GEO_API_KEY.strip()

    if provider_name == "mock":
        provider = MockIPGeoProvider()
    elif not api_key or api_key == "your_api_key_here":
        return create_unconfigured_ip_response(cleaned, version_str)
    else:
        provider = HTTPGeoProvider()

    return await provider.lookup_ip(cleaned, version_str)
