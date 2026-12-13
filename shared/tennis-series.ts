export type TourGroup =
  | 'ATP'
  | 'WTA'
  | 'Challenger'
  | 'ITF'
  | 'Team & Exhibition'
  | 'Grand Slam & Futures'
  | 'Other';

export const CORE_MATCH_SERIES = [
  'KXATPMATCH',
  'KXWTAMATCH',
  'KXATPCHALLENGERMATCH',
  'KXWTACHALLENGERMATCH',
  'KXCHALLENGERMATCH',
  'KXITFMATCH',
  'KXITFWMATCH',
  'KXWTTTEAMMATCH',
  'KXATPDOUBLES',
  'KXWTADOUBLES',
  'KXATPSETWINNER',
  'KXWTASETWINNER',
  'KXEXHIBITIONMEN',
  'KXEXHIBITIONWOMEN',
  'KXATPCHALLENGERDOUBLES',
  'KXITFDOUBLES',
  'KXITFWDOUBLES',
  'KXDAVISCUPMATCH',
  'KXUNITEDCUPMATCH',
  'KXLAVERCUPMATCH',
  'KXLAVERCUPDOUBLESMATCH',
  'KXMIXEDDOUBLESMATCH',
  'KXSIXKINGSMATCH',
  'KXSIXKINGSSLAMMATCH',
  'KXTENNISEXHIBITION',
  'KXATPCHALLENGERSETWINNER',
  'KXWTACHALLENGERSETWINNER',
  'KXDAVISCUPSETWINNER',
];

export const CORE_FUTURES_SERIES = [
  'KXATPNOVAK25',
  'KXATPT5RANK',
  'KXAOMENSINGLES',
  'KXAOWOMEN',
  'KXFOMENSINGLES',
  'KXFOWOMEN',
  'KXWMENSINGLES',
  'KXWIMWOMEN',
  'KXUSOMENSINGLES',
  'KXUSOWOMENSINGLES',
  'KXATPGRANDSLAMFIELD',
  'KXGRANDSLAM',
  'KXATP',
  'KXWTA',
  'KXATPWTA',
  'KXATPGRANDSLAM',
  'KXWTAGRANDSLAM',
  'KXATP1RANK',
  'KXWTA1RANK',
  'KXATPRETIRE',
  'KXATPCOMPETE',
  'KXWTACOMPETE',
  'KXWTATOURNWIN',
  'KXPLAYERDEAL',
  'KXSINNERFINISH',
];

export const CORE_SETTLED_SERIES = [
  'KXATPMATCH',
  'KXWTAMATCH',
  'KXATPCHALLENGERMATCH',
  'KXWTACHALLENGERMATCH',
  'KXCHALLENGERMATCH',
  'KXITFMATCH',
  'KXITFWMATCH',
  'KXWTTTEAMMATCH',
  'KXEXHIBITIONMEN',
  'KXEXHIBITIONWOMEN',
];

const TENNIS_MONEYLINE_TOKEN_RE =
  /ATP|WTA|ITF|CHALLENGER|DAVIS|LAVER|SIXKINGS|UNITEDCUP|WTT|TENNISEXHIBITION|EXHIBITION|MIXEDDOUBLES|O13|ROMEN|QO|QEM|DDF|AO|FO|US|WIM|IW|MCM|MAD|MIA|OPEN|MASTERS|GS|[A-Z]{2,10}/;
const HEAD_TO_HEAD_TOKEN_RE = /MATCH|EXHIBITION|SINGLES|DOUBLES/;
const NOT_MONEYLINE_TOKEN_RE =
  /SETWINNER|SETSWEEP|GWINNER|GAMEWINNER|GAMETOTAL|GAMESPREAD|TOTALSETS|ANYSET|TIEBREAK|EXACTMATCH|EXACTSETS|ADVANCE|ACES|RANK|TOURNWIN|FINISH|RETIRE|COMPETE|NATWINNER|ROUND|QUAL|NATSTAGE|ROCE|GTOTAL|GRANDSLAMFIELD|PICKLEBALL|PADEL|SQUASH|BADMINTON|TABLETENNIS/;

export function isMoneylineSeriesTicker(ticker: string): boolean {
  const t = ticker.toUpperCase();
  if (!HEAD_TO_HEAD_TOKEN_RE.test(t)) return false;
  return !NOT_MONEYLINE_TOKEN_RE.test(t);
}

export function futuresSeriesToRefresh(refreshedAt: Record<string, string>): string {
  let best = CORE_FUTURES_SERIES[0];
  let bestTs = Number.POSITIVE_INFINITY;
  for (const ticker of CORE_FUTURES_SERIES) {
    const parsed = Date.parse(refreshedAt[ticker] ?? '');
    const ts = Number.isFinite(parsed) ? parsed : 0;
    if (ts < bestTs) {
      bestTs = ts;
      best = ticker;
    }
  }
  return best;
}

export function classifySeries(
  ticker: string,
  title: string,
  frequency: string
): {
  tour_group: TourGroup;
  is_match_series: boolean;
} {
  const upper = `${ticker} ${title}`.toUpperCase();
  let tour_group: TourGroup = 'Other';
  const is_match_series =
    /MATCH|SINGLES|DOUBLES|SETWINNER|GAMEWINNER|GAMETOTAL|GAMESPREAD|EXACTSETS|TIEBREAK|ADVANCE|GWINNER/.test(
      ticker.toUpperCase()
    );

  if (/CHALLENGER/.test(upper)) {
    tour_group = 'Challenger';
  } else if (/ITF/.test(upper)) {
    tour_group = 'ITF';
  } else if (/WTT|LAVER|SIX\s*KINGS|EXHIBITION|BATTLE\s*OF\s*SEXES|TEAM\s*TENNIS/.test(upper)) {
    tour_group = 'Team & Exhibition';
  } else if (
    /WIMBLEDON|FRENCH\s*OPEN|US\s*OPEN|AUSTRALIAN\s*OPEN|GRAND\s*SLAM|NOVAK|DJOKOVIC|RANK|NEXT\s*GEN|TOURNAMENT\s*WINNER|CHAMPION/.test(
      upper
    ) ||
    (!is_match_series &&
      /RETIRE|COMPETE|TOURNWIN|DEAL|FINISH|SEMI|QUARTER|STAGE|ROUND|FINALS|COACH|SERENA|ALCARAZ|SINNER|FONSECA/.test(
        upper
      )) ||
    frequency === 'annual'
  ) {
    tour_group = 'Grand Slam & Futures';
  } else if (/WTA/.test(upper) || /WOMEN/.test(upper)) {
    tour_group = 'WTA';
  } else if (/ATP|DAVIS\s*CUP|MEN/.test(upper)) {
    tour_group = 'ATP';
  }

  return { tour_group, is_match_series };
}
