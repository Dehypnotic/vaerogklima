/* ==========================================================================
   VÆR OG KLIMA I NORGE - CLIMATE API & HISTORICAL DATA
   Beregner årssnitt, sesongsnitt og månedlige klimanormaler direkte fra
   ekte månedlige stasjonsobservasjoner (MET Norway / Frost API).
   ========================================================================== */

import frostMonthlyData from '../../../frost_distinct_monthly.json' with { type: 'json' };

export const CLIMATE_REGIONS = {
  all: {
    name: 'Hele Norge (Nasjonalt Snitt)',
    stations: {
      norway: { name: 'Hele Norge (Nasjonalt Snitt)', stID: 'SN18700' }
    }
  },
  ostlandet: {
    name: 'Østlandet & Innlandet',
    stations: {
      oslo_blindern: { name: 'Oslo - Blindern', stID: 'SN18700' },
      lillehammer: { name: 'Lillehammer - Sæterengen', stID: 'SN12550' },
      drammen: { name: 'Drammen - Berskog', stID: 'SN17150' },
      geilo: { name: 'Geilo - Geilostølen', stID: 'SN23550' }
    }
  },
  sorlandet: {
    name: 'Sørlandet',
    stations: {
      kristiansand: { name: 'Kristiansand - Kjevik', stID: 'SN39040' },
      arendal: { name: 'Arendal - Torungen Fyr', stID: 'SN36200' },
      lindesnes: { name: 'Lindesnes Fyr', stID: 'SN41100' }
    }
  },
  vestlandet: {
    name: 'Vestlandet',
    stations: {
      bergen_florida: { name: 'Bergen - Florida', stID: 'SN50540' },
      stavanger_sola: { name: 'Stavanger - Sola', stID: 'SN44560' },
      floro: { name: 'Florø Lufthavn', stID: 'SN57710' },
      laerdal: { name: 'Lærdal - Tønjum', stID: 'SN53150' }
    }
  },
  nordvestlandet: {
    name: 'Nordvestlandet & Møre og Romsdal',
    stations: {
      ona: { name: 'Ona Fyr', stID: 'SN62480' },
      kristiansund: { name: 'Kristiansund Lufthavn - Kvernberget', stID: 'SN64330' },
      molde: { name: 'Molde Lufthavn - Årø', stID: 'SN62270' },
      sunndalsora: { name: 'Sunndalsøra', stID: 'SN63420' },
      tafjord: { name: 'Tafjord', stID: 'SN60500' }
    }
  },
  trondelag: {
    name: 'Trøndelag & Midt-Norge',
    stations: {
      trondheim_voll: { name: 'Trondheim - Voll', stID: 'SN68860' },
      roros: { name: 'Røros Lufthavn', stID: 'SN10380' },
      steinkjer: { name: 'Steinkjer - Egge', stID: 'SN70850' }
    }
  },
  nordnorge: {
    name: 'Nord-Norge & Finnmark',
    stations: {
      tromso: { name: 'Tromsø - Langnes', stID: 'SN90450' },
      bodo: { name: 'Bodø Lufthavn', stID: 'SN82290' },
      svolvaer: { name: 'Svolvær Lufthavn', stID: 'SN85450' },
      karasjok: { name: 'Karasjok - Markannjarga', stID: 'SN97250' },
      kautokeino: { name: 'Kautokeino', stID: 'SN96450' },
      vardo: { name: 'Vardø Radio', stID: 'SN98550' }
    }
  },
  arktis: {
    name: 'Arktis & Øyer',
    stations: {
      svalbard_lufthavn: { name: 'Svalbard Lufthavn', stID: 'SN99840' },
      ny_alesund: { name: 'Ny-Ålesund', stID: 'SN99910' },
      jan_mayen: { name: 'Jan Mayen', stID: 'SN99950' },
      bjornoya: { name: 'Bjørnøya', stID: 'SN99710' }
    }
  }
};

export function getStationConfig(stationKey = 'norway') {
  for (const regKey in CLIMATE_REGIONS) {
    const reg = CLIMATE_REGIONS[regKey];
    if (reg.stations && reg.stations[stationKey]) {
      return reg.stations[stationKey];
    }
  }
  return CLIMATE_REGIONS.all.stations.norway;
}

export const CLIMATE_SEASONS = {
  annual: { name: 'Hele året (Årsgjennomsnitt)', icon: '🌍' },
  winter: { name: 'Vinter (Desember – Februar)', icon: '❄️' },
  spring: { name: 'Vår (Mars – Mai)', icon: '🌸' },
  summer: { name: 'Sommer (Juni – August)', icon: '☀️' },
  autumn: { name: 'Høst (September – November)', icon: '🍂' }
};

function getSeasonTempForYear(stationMonthly, year, seasonKey) {
  const cur = stationMonthly[String(year)];
  if (!cur) return null;

  let vals = [];
  if (seasonKey === 'annual') {
    for (let m = 1; m <= 12; m++) {
      if (typeof cur[String(m)] !== 'number') return null;
      vals.push(cur[String(m)]);
    }
  } else if (seasonKey === 'winter') {
    const prev = stationMonthly[String(year - 1)];
    if (!prev || typeof prev['12'] !== 'number' || typeof cur['1'] !== 'number' || typeof cur['2'] !== 'number') {
      return null;
    }
    vals = [prev['12'], cur['1'], cur['2']];
  } else if (seasonKey === 'spring') {
    if (typeof cur['3'] !== 'number' || typeof cur['4'] !== 'number' || typeof cur['5'] !== 'number') return null;
    vals = [cur['3'], cur['4'], cur['5']];
  } else if (seasonKey === 'summer') {
    if (typeof cur['6'] !== 'number' || typeof cur['7'] !== 'number' || typeof cur['8'] !== 'number') return null;
    vals = [cur['6'], cur['7'], cur['8']];
  } else if (seasonKey === 'autumn') {
    if (typeof cur['9'] !== 'number' || typeof cur['10'] !== 'number' || typeof cur['11'] !== 'number') return null;
    vals = [cur['9'], cur['10'], cur['11']];
  }

  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

function computePeriodMonthlyNormals(stationMonthly, startYear, endYear) {
  const result = [];
  for (let m = 1; m <= 12; m++) {
    const vals = [];
    for (let y = startYear; y <= endYear; y++) {
      const yObj = stationMonthly[String(y)];
      if (yObj && typeof yObj[String(m)] === 'number') {
        vals.push(yObj[String(m)]);
      }
    }
    if (vals.length >= 3) {
      const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
      result.push(Number(avg.toFixed(1)));
    } else {
      result.push(null);
    }
  }
  return result;
}

const ARCTIC_STATIONS = new Set(['svalbard_lufthavn', 'ny_alesund', 'jan_mayen', 'bjornoya']);

function getMainlandBaseStations() {
  return Object.keys(frostMonthlyData).filter(k => {
    if (k === 'norway' || ARCTIC_STATIONS.has(k)) return false;
    const years61_90 = Object.keys(frostMonthlyData[k] || {})
      .map(Number)
      .filter(y => y >= 1961 && y <= 1990);
    return years61_90.length >= 15;
  });
}

/**
 * Henter ekte månedlige klimanormaler (1961-1990, 1991-2020, 2011-2025) fra stasjonsdata
 */
function getMonthlyNormals(stationKey) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Des'];

  if (stationKey === 'norway') {
    const baseStations = getMainlandBaseStations();
    const avgPeriod = (startYear, endYear) => {
      const perStation = baseStations.map(k => computePeriodMonthlyNormals(frostMonthlyData[k], startYear, endYear));
      return months.map((_, mIdx) => {
        const vals = perStation.map(arr => arr[mIdx]).filter(v => v !== null);
        if (vals.length === 0) return null;
        return Number((vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1));
      });
    };
    return {
      months,
      n1961_1990: avgPeriod(1961, 1990),
      n1991_2020: avgPeriod(1991, 2020),
      n2011_2025: avgPeriod(2011, 2025)
    };
  }

  const stationMonthly = frostMonthlyData[stationKey] || {};

  return {
    months,
    n1961_1990: computePeriodMonthlyNormals(stationMonthly, 1961, 1990),
    n1991_2020: computePeriodMonthlyNormals(stationMonthly, 1991, 2020),
    n2011_2025: computePeriodMonthlyNormals(stationMonthly, 2011, 2025)
  };
}

/**
 * Henter historiske klimadata for valgt stasjon og årstid fra ekte Frost-målinger
 */
export async function getClimateDataForRegion(stationKey = 'norway', seasonKey = 'annual') {
  const station = getStationConfig(stationKey);
  const season = CLIMATE_SEASONS[seasonKey] || CLIMATE_SEASONS.annual;

  let baseTemp = 0;
  let baselineLabel = '1961–1990 normal';
  let seriesWithAnomaly = [];

  if (stationKey === 'norway') {
    const baseStations = getMainlandBaseStations();
    const stBaselines = {};
    for (const k of baseStations) {
      const vals = [];
      for (let y = 1961; y <= 1990; y++) {
        const t = getSeasonTempForYear(frostMonthlyData[k], y, seasonKey);
        if (t !== null) vals.push(t);
      }
      if (vals.length >= 10) {
        stBaselines[k] = vals.reduce((a, b) => a + b, 0) / vals.length;
      }
    }

    const validKeys = Object.keys(stBaselines);
    baseTemp = validKeys.length > 0
      ? validKeys.reduce((sum, k) => sum + stBaselines[k], 0) / validKeys.length
      : 0;

    for (let year = 1900; year <= 2025; year++) {
      const anoms = [];
      for (const k of validKeys) {
        const t = getSeasonTempForYear(frostMonthlyData[k], year, seasonKey);
        if (t !== null) {
          anoms.push(t - stBaselines[k]);
        }
      }
      if (anoms.length > 0) {
        const meanAnom = anoms.reduce((a, b) => a + b, 0) / anoms.length;
        seriesWithAnomaly.push({
          year,
          absTemp: Number((baseTemp + meanAnom).toFixed(1)),
          anomaly: Number(meanAnom.toFixed(2))
        });
      }
    }
  } else {
    const stationMonthly = frostMonthlyData[stationKey] || {};
    const rawYears = Object.keys(stationMonthly)
      .map(Number)
      .filter(y => !isNaN(y))
      .sort((a, b) => a - b);

    const measuredPoints = [];
    for (const year of rawYears) {
      const temp = getSeasonTempForYear(stationMonthly, year, seasonKey);
      if (temp !== null) {
        measuredPoints.push({ year, absTemp: temp });
      }
    }

    // Referansenormal: 1961-1990 dersom stasjonen har minst 10 målte år i perioden, ellers stasjonens egen måleperiode
    const baseline1961_1990 = measuredPoints.filter(p => p.year >= 1961 && p.year <= 1990);
    const useStandardBaseline = baseline1961_1990.length >= 10;
    const baselinePoints = useStandardBaseline ? baseline1961_1990 : measuredPoints;

    baseTemp = baselinePoints.length > 0
      ? baselinePoints.reduce((sum, p) => sum + p.absTemp, 0) / baselinePoints.length
      : 0;

    baselineLabel = useStandardBaseline
      ? '1961–1990 normal'
      : (measuredPoints.length > 0
          ? `stasjonssnitt ${measuredPoints[0].year}–${measuredPoints[measuredPoints.length - 1].year}`
          : 'stasjonsnormal');

    seriesWithAnomaly = measuredPoints.map(p => ({
      year: p.year,
      absTemp: Number(p.absTemp.toFixed(1)),
      anomaly: Number((p.absTemp - baseTemp).toFixed(2))
    }));
  }

  const series = seriesWithAnomaly.map((item, index) => {
    const windowStart = Math.max(0, index - 5);
    const windowEnd = Math.min(seriesWithAnomaly.length - 1, index + 4);
    const slice = seriesWithAnomaly.slice(windowStart, windowEnd + 1);
    const avgAnomaly = slice.reduce((acc, curr) => acc + curr.anomaly, 0) / slice.length;

    return {
      year: item.year,
      anomaly: item.anomaly,
      absTemp: item.absTemp,
      trend: Number((baseTemp + avgAnomaly).toFixed(2)),
      movingAvgAnomaly: Number(avgAnomaly.toFixed(2)),
      precipMm: null
    };
  });

  const records = {
    warmest: [...series].sort((a, b) => b.absTemp - a.absTemp).slice(0, 10),
    coldest: [...series].sort((a, b) => a.absTemp - b.absTemp).slice(0, 10),
    anomaly: [...series].sort((a, b) => b.anomaly - a.anomaly).slice(0, 10),
    wettest: []
  };

  const normals = getMonthlyNormals(stationKey);
  const lastPoint = series[series.length - 1];
  const firstYear = series.length > 0 ? series[0].year : null;
  const lastYear = series.length > 0 ? lastPoint.year : null;

  return {
    regionName: station.name,
    stationID: station.stID,
    seasonName: season.name,
    seasonIcon: season.icon,
    series,
    records,
    normals,
    summary: {
      recentYearAnomaly: lastPoint ? lastPoint.anomaly.toFixed(1) : '0.0',
      recentTrendIncrease: lastPoint ? lastPoint.movingAvgAnomaly.toFixed(1) : '0.0',
      baseTemp: Number(baseTemp.toFixed(1)),
      baselineLabel,
      firstYear,
      lastYear
    }
  };
}
