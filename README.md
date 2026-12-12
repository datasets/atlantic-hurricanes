Atlantic hurricane seasons since 1995 have packed nearly twice the energy of the three decades before, with more than twice as many major hurricanes a year. Every known Atlantic tropical storm and hurricane from 1851 to 2025, with yearly totals, a summary of each storm and its six-hourly track, from the US National Hurricane Center.

## Coverage and sources

Every known Atlantic tropical and subtropical cyclone from 1851 to 2025, from the NOAA National Hurricane Center's best-track database, HURDAT2. It covers 1,988 systems over 175 seasons (1,787 of them named-storm strength), in the North Atlantic, the Gulf of Mexico and the Caribbean. Winds are maximum sustained 1-minute winds in knots (kt), pressures are in millibars (mb), and accumulated cyclone energy (ACE) is in units of 10^4 kt^2.

This is a frozen snapshot taken on 2026-11-22 of the HURDAT2 version released on 23 September 2026 (file `hurdat2-1851-2025-092326.txt`, covering 1851 to the 2025 season). NHC revises HURDAT2 every spring after each season and from its ongoing reanalysis of old seasons, so later versions will differ slightly.

## What stands out

Since 1966, when weather satellites began watching the whole basin, only one in five Atlantic named storms became a major hurricane (Category 3 or higher): 160 of 793, or 20.2%. Yet those 160 storms produced 58.8% of all the accumulated cyclone energy of 1966-2025. Much of a season's energy comes from a handful of storms. The share is a 60-year average, not a constant: major hurricanes were 16.4% of named storms and 48.0% of ACE in 1966–1995, against 22.8% and 65.5% in 1996–2025.

## Data

The big caveat: counts are not like-for-like over time. Before aircraft reconnaissance (from the mid-1940s) and especially before satellites (from about 1966), storms that were short-lived, weak or far from land and shipping lanes were often missed, and peak winds of remote storms were estimated from sparse reports. The average season has 8.6 named storms in 1851-1965 and 13.2 in 1966-2025, but much of that gap is better detection, not more storms. Compare long-run counts with care, and prefer the satellite era for trends.

Even so, the most energetic season on record is 1933 (ACE 258.57), ahead of 2005 (250.13) and 1893 (231.15). The record for named storms is 2020 (30), and for hurricanes 2005 (15). 2005 and 2020 share the record for major hurricanes (7).

### data/seasons.csv

One row per season, 1851-2025 (175 rows).

- `year`: season year, from the storm identifier.
- `named_storms`: storms that reached tropical storm, subtropical storm or hurricane status (34 kt or more). Unnamed storms, including all those before 1950, are counted.
- `hurricanes`: storms that reached hurricane status (64 kt or more).
- `major_hurricanes`: hurricanes that reached Category 3 or higher (96 kt or more while a hurricane).
- `ace`: accumulated cyclone energy: the sum of the squares of the maximum wind at each six-hourly fix (00, 06, 12 and 18 UTC) while the system is a tropical storm, subtropical storm or hurricane with winds of 34 kt or more, divided by 10,000.

ACE check against NOAA's published figures: NOAA NCEI gives 162 for 2024 (this file: 161.58) and "about 226" for 2017 (224.88). NOAA CPC's 2005 summary gave 249 (250.13 here). The small differences come from later revisions to HURDAT2 and from whether subtropical storm periods are counted (CPC's 2005 definition counted only tropical storms and hurricanes, which gives 247.98 for 2005 from this data). Including them matches NCEI's 2024 value, which needs the subtropical stages of Debby and Patty. Counts can also change after a season: NCEI's 2020 summary gave 13 hurricanes and 6 major hurricanes, while the current HURDAT2 has 14 and 7 after post-season reviews.

### data/storms.csv

One row per storm (1,988 rows).

- `storm_id`: HURDAT2 identifier, AL + number + year, such as AL092021.
- `name`: storm name, or UNNAMED.
- `year`: season year.
- `start_date`, `end_date`: first and last best-track dates (UTC), at any status, so they can include the depression, low or extratropical stages.
- `max_wind_kt`: highest wind in any record, including extratropical stages. Empty for a few 1967 depressions with no wind assigned.
- `min_pressure_mb`: lowest central pressure. Often empty before 1979, when pressures began to be analysed for every fix.
- `peak_status`: highest classification reached: HU, TS, SS, TD, SD, or other (the 1967 depressions and similar).
- `peak_category`: peak Saffir-Simpson category (1-5) from the highest wind while at hurricane status (64-82 kt Category 1, 83-95 kt Category 2, 96-112 kt Category 3, 113-136 kt Category 4, 137 kt or more Category 5). Empty if never a hurricane.
- `ace`: this storm's ACE, same definition as above.

US landfall is not included. HURDAT2 marks landfalls (record identifier L) but does not say which country, and NHC's format guide says landfalls are only fully marked for the continental US in 1851-1970 and 1991 onward (international ones only in 1951-1970 and 1991 onward). In this version 1976-1982 has no landfall marks and 1983-1990 only a few, so a landfall flag would quietly miss storms. The L marks are kept in `track.csv` for anyone who wants to work with them.

### data/track.csv

The full best track (55,524 rows): one row per storm per fix, mostly every six hours, plus extra fixes at landfalls and intensity peaks.

- `storm_id`: joins to `storms.csv`.
- `datetime`: time of the fix, UTC.
- `record_identifier`: L landfall, C closest approach to a coast, G genesis, I intensity peak, P pressure minimum, R detail during rapid change, S status change, T extra track detail, W wind maximum; empty for routine fixes.
- `status`: TD, TS, HU, EX (extratropical), SD, SS, LO (low), WV (tropical wave) or DB (disturbance).
- `latitude`, `longitude`: centre position in degrees (west is negative).
- `max_wind_kt`: winds are given to the nearest 10 kt for 1851-1885 and to the nearest 5 kt from 1886.
- `min_pressure_mb`: empty where missing.

HURDAT2 also has wind radii (from 2004) and radius of maximum wind (from 2021); they are left out here and are in the archived source file.

## Source and licence

Source: NOAA National Hurricane Center, Atlantic hurricane database (HURDAT2) 1851-2025, from the NHC data archive at https://www.nhc.noaa.gov/data/#hurdat. Format: Landsea and Franklin, "The revised Atlantic hurricane database (HURDAT2)", NHC, April 2022.

Licence: public domain (US-PD), as a work of the US federal government. NHC's disclaimer (https://www.nhc.noaa.gov/disclaimer.shtml) says: "The information on government servers are in the public domain, unless specifically annotated otherwise, and may be used freely by the public. This information shall not be modified in content and then presented as offical government material." The tables here are derived from NHC data and are not official NOAA products.
