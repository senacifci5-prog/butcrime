import urllib.request
import json
import os

print("Fetching data from World Bank API (UNODC sources)...")

def fetch_indicator(indicator):
    # Fetch data for all countries, most recent year, JSON format
    url = f"http://api.worldbank.org/v2/country/all/indicator/{indicator}?format=json&per_page=1000&mrv=1"
    try:
        req = urllib.request.urlopen(url)
        res = json.loads(req.read())
        if len(res) > 1:
            data = res[1]
            result = {}
            for item in data:
                country_code = item['countryiso3code']
                if country_code: # Skip aggregates that don't have iso3
                    result[country_code] = {
                        'name': item['country']['value'],
                        'value': item['value'],
                        'year': item['date']
                    }
            return result
        return {}
    except Exception as e:
        print(f"Error fetching {indicator}: {e}")
        return {}

# VC.IHR.PSRC.P5 : Intentional homicides (per 100,000 people)
# VC.IHR.PSRC.FE.P5 : Intentional homicides, female (per 100,000 female)
# VC.IHR.PSRC.MA.P5 : Intentional homicides, male (per 100,000 male)
# SL.UEM.TOTL.ZS : Unemployment, total (% of total labor force) (modeled ILO estimate)
# NY.GDP.PCAP.CD : GDP per capita (current US$)

print("Fetching overall homicide rates...")
hom_total = fetch_indicator("VC.IHR.PSRC.P5")
print("Fetching female homicide rates...")
hom_fem = fetch_indicator("VC.IHR.PSRC.FE.P5")
print("Fetching male homicide rates...")
hom_male = fetch_indicator("VC.IHR.PSRC.MA.P5")
print("Fetching unemployment rates...")
unemp = fetch_indicator("SL.UEM.TOTL.ZS")
print("Fetching GDP per capita...")
gdp = fetch_indicator("NY.GDP.PCAP.CD")

countries = {}

# Merge data
all_codes = set(list(hom_total.keys()) + list(unemp.keys()) + list(gdp.keys()))

for code in all_codes:
    if code not in hom_total: 
        continue # Only include countries with homicide data
    
    country_name = hom_total[code]['name']
    
    countries[code] = {
        'countryCode': code,
        'countryName': country_name,
        'homicideRate': hom_total[code]['value'],
        'homicideYear': hom_total[code]['year'],
        'homicideFemale': hom_fem.get(code, {}).get('value', None),
        'homicideMale': hom_male.get(code, {}).get('value', None),
        'unemployment': unemp.get(code, {}).get('value', None),
        'gdpPerCapita': gdp.get(code, {}).get('value', None)
    }

# Convert to list and filter out None homicide rates
country_list = [v for v in countries.values() if v['homicideRate'] is not None]

# Sort by country name
country_list.sort(key=lambda x: x['countryName'])

# Write to global_data.js
js_content = f"const globalData = {json.dumps(country_list, indent=4, ensure_ascii=False)};\n"

out_path = r"c:\Users\SENA ÇİFÇİ\crime-simulation\global_data.js"
with open(out_path, "w", encoding="utf-8") as f:
    f.write(js_content)

print(f"Successfully generated {out_path} with {len(country_list)} countries.")
