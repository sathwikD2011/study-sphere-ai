export type ArenaSportKey = 'cricket' | 'football' | 'basketball' | 'badminton' | 'track';

export interface SportsStarProfile {
  id: string;
  sport: ArenaSportKey;
  name: string;
  shortLabel: string;
  jerseyNumber: number;
  defaultTeamId: string;
  signatureMove: string;
  celebrationShout: string;
  skinTone: string;
  hairColor: string;
  /** Style hint used inside custom SVG player renderer */
  styleVariant: 'power' | 'classic' | 'acrobatic' | 'speed';
}

export interface SportsTeamProfile {
  id: string;
  sport: ArenaSportKey;
  name: string;
  shortCode: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  cityOrNation: string;
}

export const SPORTS_TEAMS: SportsTeamProfile[] = [
  // Cricket Teams
  { id: 'ind_cric', sport: 'cricket', name: 'Team India', shortCode: 'IND', primaryColor: '#1D4ED8', secondaryColor: '#0284C7', accentColor: '#F97316', cityOrNation: 'India' },
  { id: 'csk', sport: 'cricket', name: 'Chennai Super Kings', shortCode: 'CSK', primaryColor: '#EAB308', secondaryColor: '#CA8A04', accentColor: '#1E3A8A', cityOrNation: 'Chennai' },
  { id: 'mi', sport: 'cricket', name: 'Mumbai Indians', shortCode: 'MI', primaryColor: '#1D4ED8', secondaryColor: '#1E40AF', accentColor: '#FACC15', cityOrNation: 'Mumbai' },
  { id: 'rcb', sport: 'cricket', name: 'Royal Challengers', shortCode: 'RCB', primaryColor: '#DC2626', secondaryColor: '#111827', accentColor: '#FBBF24', cityOrNation: 'Bengaluru' },
  { id: 'kkr', sport: 'cricket', name: 'Kolkata Knight Riders', shortCode: 'KKR', primaryColor: '#6D28D9', secondaryColor: '#3B0764', accentColor: '#FBBF24', cityOrNation: 'Kolkata' },
  { id: 'srh', sport: 'cricket', name: 'Sunrisers Hyderabad', shortCode: 'SRH', primaryColor: '#EA580C', secondaryColor: '#111827', accentColor: '#FDE047', cityOrNation: 'Hyderabad' },
  { id: 'aus_cric', sport: 'cricket', name: 'Australia Baggy Greens', shortCode: 'AUS', primaryColor: '#FACC15', secondaryColor: '#15803D', accentColor: '#166534', cityOrNation: 'Australia' },
  { id: 'eng_cric', sport: 'cricket', name: 'England Three Lions', shortCode: 'ENG', primaryColor: '#1E3A8A', secondaryColor: '#E11D48', accentColor: '#FFFFFF', cityOrNation: 'England' },

  // Football Teams
  { id: 'real_madrid', sport: 'football', name: 'Real Madrid', shortCode: 'RMA', primaryColor: '#F8FAFC', secondaryColor: '#E2E8F0', accentColor: '#F59E0B', cityOrNation: 'Madrid' },
  { id: 'barcelona', sport: 'football', name: 'FC Barcelona', shortCode: 'BAR', primaryColor: '#1D4ED8', secondaryColor: '#B91C1C', accentColor: '#FACC15', cityOrNation: 'Barcelona' },
  { id: 'argentina', sport: 'football', name: 'Argentina Albiceleste', shortCode: 'ARG', primaryColor: '#38BDF8', secondaryColor: '#FFFFFF', accentColor: '#FBBF24', cityOrNation: 'Argentina' },
  { id: 'portugal', sport: 'football', name: 'Portugal Seleção', shortCode: 'POR', primaryColor: '#DC2626', secondaryColor: '#15803D', accentColor: '#FBBF24', cityOrNation: 'Portugal' },
  { id: 'man_city', sport: 'football', name: 'Manchester City', shortCode: 'MCI', primaryColor: '#38BDF8', secondaryColor: '#0284C7', accentColor: '#FFFFFF', cityOrNation: 'Manchester' },
  { id: 'psg', sport: 'football', name: 'Paris Saint-Germain', shortCode: 'PSG', primaryColor: '#1E3A8A', secondaryColor: '#DC2626', accentColor: '#FFFFFF', cityOrNation: 'Paris' },
  { id: 'liverpool', sport: 'football', name: 'Liverpool FC', shortCode: 'LIV', primaryColor: '#B91C1C', secondaryColor: '#991B1B', accentColor: '#FDE047', cityOrNation: 'Liverpool' },
  { id: 'india_ft', sport: 'football', name: 'India Blue Tigers', shortCode: 'IND', primaryColor: '#2563EB', secondaryColor: '#1D4ED8', accentColor: '#F97316', cityOrNation: 'India' },

  // Basketball Teams
  { id: 'lakers', sport: 'basketball', name: 'LA Lakers', shortCode: 'LAL', primaryColor: '#7C3AED', secondaryColor: '#FACC15', accentColor: '#FFFFFF', cityOrNation: 'Los Angeles' },
  { id: 'warriors', sport: 'basketball', name: 'Golden State Warriors', shortCode: 'GSW', primaryColor: '#1D4ED8', secondaryColor: '#FACC15', accentColor: '#FFFFFF', cityOrNation: 'San Francisco' },
  { id: 'celtics', sport: 'basketball', name: 'Boston Celtics', shortCode: 'BOS', primaryColor: '#15803D', secondaryColor: '#FFFFFF', accentColor: '#FBBF24', cityOrNation: 'Boston' },
  { id: 'bulls', sport: 'basketball', name: 'Chicago Bulls', shortCode: 'CHI', primaryColor: '#DC2626', secondaryColor: '#111827', accentColor: '#FFFFFF', cityOrNation: 'Chicago' },
  { id: 'usa_bball', sport: 'basketball', name: 'Team USA Hoops', shortCode: 'USA', primaryColor: '#1E3A8A', secondaryColor: '#DC2626', accentColor: '#FFFFFF', cityOrNation: 'USA' },

  // Badminton Teams
  { id: 'ind_badmin', sport: 'badminton', name: 'India Shuttlers', shortCode: 'IND', primaryColor: '#0284C7', secondaryColor: '#F97316', accentColor: '#FFFFFF', cityOrNation: 'India' },
  { id: 'den_badmin', sport: 'badminton', name: 'Denmark Vikings', shortCode: 'DEN', primaryColor: '#DC2626', secondaryColor: '#FFFFFF', accentColor: '#FBBF24', cityOrNation: 'Denmark' },
  { id: 'ina_badmin', sport: 'badminton', name: 'Indonesia Garuda', shortCode: 'INA', primaryColor: '#B91C1C', secondaryColor: '#111827', accentColor: '#FACC15', cityOrNation: 'Indonesia' },
  { id: 'jpn_badmin', sport: 'badminton', name: 'Japan Samurai', shortCode: 'JPN', primaryColor: '#1E293B', secondaryColor: '#E11D48', accentColor: '#FFFFFF', cityOrNation: 'Japan' },

  // Track Teams
  { id: 'ind_track', sport: 'track', name: 'India Athletics', shortCode: 'IND', primaryColor: '#2563EB', secondaryColor: '#F97316', accentColor: '#FFFFFF', cityOrNation: 'India' },
  { id: 'jam_track', sport: 'track', name: 'Jamaica Sprint Club', shortCode: 'JAM', primaryColor: '#FACC15', secondaryColor: '#15803D', accentColor: '#111827', cityOrNation: 'Jamaica' },
  { id: 'usa_track', sport: 'track', name: 'USA Track Stars', shortCode: 'USA', primaryColor: '#1E3A8A', secondaryColor: '#DC2626', accentColor: '#FFFFFF', cityOrNation: 'USA' },
  { id: 'ken_track', sport: 'track', name: 'Kenya Runners', shortCode: 'KEN', primaryColor: '#DC2626', secondaryColor: '#15803D', accentColor: '#FFFFFF', cityOrNation: 'Kenya' },
];

export const SPORTS_STARS: SportsStarProfile[] = [
  // Cricket Stars
  { id: 'msd', sport: 'cricket', name: 'MS Dhoni', shortLabel: 'MSD #7', jerseyNumber: 7, defaultTeamId: 'csk', signatureMove: 'Helicopter Six', celebrationShout: 'MSD HELICOPTER SIX!', skinTone: '#D69E72', hairColor: '#1E1B18', styleVariant: 'power' },
  { id: 'vk', sport: 'cricket', name: 'Virat Kohli', shortLabel: 'VK #18', jerseyNumber: 18, defaultTeamId: 'rcb', signatureMove: 'Classic Cover Drive', celebrationShout: 'KING KOHLI CRACKER!', skinTone: '#E2B48C', hairColor: '#1E1B18', styleVariant: 'classic' },
  { id: 'rohit', sport: 'cricket', name: 'Rohit Sharma', shortLabel: 'Rohit #45', jerseyNumber: 45, defaultTeamId: 'mi', signatureMove: 'Pull Shot Six', celebrationShout: 'HITMAN SUPER PULL!', skinTone: '#D69E72', hairColor: '#1F2937', styleVariant: 'power' },
  { id: 'bumrah', sport: 'cricket', name: 'Jasprit Bumrah', shortLabel: 'Bumrah #93', jerseyNumber: 93, defaultTeamId: 'ind_cric', signatureMove: 'Yorker Precision', celebrationShout: 'BOOM BOOM STRIKE!', skinTone: '#C89267', hairColor: '#111827', styleVariant: 'speed' },
  { id: 'sachin', sport: 'cricket', name: 'Sachin Tendulkar', shortLabel: 'Sachin #10', jerseyNumber: 10, defaultTeamId: 'ind_cric', signatureMove: 'Straight Drive', celebrationShout: 'MASTER BLASTER SHOT!', skinTone: '#D69E72', hairColor: '#1C1917', styleVariant: 'classic' },
  { id: 'gill', sport: 'cricket', name: 'Shubman Gill', shortLabel: 'Gill #77', jerseyNumber: 77, defaultTeamId: 'ind_cric', signatureMove: 'Lofted Extra Cover', celebrationShout: 'PRINCE GILL BOUNDARY!', skinTone: '#E5BC96', hairColor: '#292524', styleVariant: 'classic' },
  { id: 'hardik', sport: 'cricket', name: 'Hardik Pandya', shortLabel: 'Hardik #33', jerseyNumber: 33, defaultTeamId: 'mi', signatureMove: 'No-Look Sixer', celebrationShout: 'HARDIK POWER SIX!', skinTone: '#C68B59', hairColor: '#111827', styleVariant: 'power' },
  { id: 'smriti', sport: 'cricket', name: 'Smriti Mandhana', shortLabel: 'Smriti #18', jerseyNumber: 18, defaultTeamId: 'rcb', signatureMove: 'Graceful Lofter', celebrationShout: 'SMRITI CLASSY SIX!', skinTone: '#E2B48C', hairColor: '#1C1917', styleVariant: 'classic' },

  // Football Stars
  { id: 'ronaldo', sport: 'football', name: 'Cristiano Ronaldo', shortLabel: 'Ronaldo #7', jerseyNumber: 7, defaultTeamId: 'portugal', signatureMove: 'SIUUU Knuckleball', celebrationShout: 'SIUUU! TOP BIN GOAL!', skinTone: '#D69E72', hairColor: '#1E1B18', styleVariant: 'power' },
  { id: 'messi', sport: 'football', name: 'Lionel Messi', shortLabel: 'Messi #10', jerseyNumber: 10, defaultTeamId: 'argentina', signatureMove: 'Magic Curled Free Kick', celebrationShout: 'MAGIC LM10 CURL GOAL!', skinTone: '#E2B48C', hairColor: '#292524', styleVariant: 'classic' },
  { id: 'mbappe', sport: 'football', name: 'Kylian Mbappé', shortLabel: 'Mbappé #9', jerseyNumber: 9, defaultTeamId: 'real_madrid', signatureMove: 'Supersonic Finish', celebrationShout: 'TURBO MBAPPÉ GOAL!', skinTone: '#9C6B49', hairColor: '#111827', styleVariant: 'speed' },
  { id: 'haaland', sport: 'football', name: 'Erling Haaland', shortLabel: 'Haaland #9', jerseyNumber: 9, defaultTeamId: 'man_city', signatureMove: 'Viking Thunderbolt', celebrationShout: 'HAALAND ROCKET GOAL!', skinTone: '#F1D3B3', hairColor: '#FDE047', styleVariant: 'power' },
  { id: 'neymar', sport: 'football', name: 'Neymar Jr', shortLabel: 'Neymar #10', jerseyNumber: 10, defaultTeamId: 'psg', signatureMove: 'Samba Rainbow Flick', celebrationShout: 'SAMBA NEYMAR GOAL!', skinTone: '#D69E72', hairColor: '#1C1917', styleVariant: 'acrobatic' },
  { id: 'vini', sport: 'football', name: 'Vinícius Jr', shortLabel: 'Vini #7', jerseyNumber: 7, defaultTeamId: 'real_madrid', signatureMove: 'Baila Curler', celebrationShout: 'VINI JR TOP CORNER!', skinTone: '#8D5B3E', hairColor: '#111827', styleVariant: 'speed' },
  { id: 'salah', sport: 'football', name: 'Mohamed Salah', shortLabel: 'Salah #11', jerseyNumber: 11, defaultTeamId: 'liverpool', signatureMove: 'Anfield Finesse', celebrationShout: 'MO SALAH FINESSE GOAL!', skinTone: '#C89267', hairColor: '#1C1917', styleVariant: 'classic' },
  { id: 'chhetri', sport: 'football', name: 'Sunil Chhetri', shortLabel: 'Chhetri #11', jerseyNumber: 11, defaultTeamId: 'india_ft', signatureMove: 'Captain Blue Tiger', celebrationShout: 'CAPTAIN CHHETRI GOAL!', skinTone: '#C89267', hairColor: '#111827', styleVariant: 'classic' },

  // Basketball Stars
  { id: 'lebron', sport: 'basketball', name: 'LeBron James', shortLabel: 'LeBron #23', jerseyNumber: 23, defaultTeamId: 'lakers', signatureMove: 'Tomahawk Dunk', celebrationShout: 'KING JAMES SWISH!', skinTone: '#8D5B3E', hairColor: '#111827', styleVariant: 'power' },
  { id: 'curry', sport: 'basketball', name: 'Stephen Curry', shortLabel: 'Curry #30', jerseyNumber: 30, defaultTeamId: 'warriors', signatureMove: 'Logo Three-Pointer', celebrationShout: 'CHEF CURRY FROM DEEP!', skinTone: '#D69E72', hairColor: '#1E1B18', styleVariant: 'classic' },
  { id: 'giannis', sport: 'basketball', name: 'Giannis Antetokounmpo', shortLabel: 'Giannis #34', jerseyNumber: 34, defaultTeamId: 'celtics', signatureMove: 'Eurostep Jam', celebrationShout: 'GIANNIS EUROSTEP BUCKET!', skinTone: '#7D4E35', hairColor: '#111827', styleVariant: 'acrobatic' },
  { id: 'durant', sport: 'basketball', name: 'Kevin Durant', shortLabel: 'KD #35', jerseyNumber: 35, defaultTeamId: 'usa_bball', signatureMove: 'Unstoppable Pull-Up', celebrationShout: 'KD PURE SWISH!', skinTone: '#8D5B3E', hairColor: '#111827', styleVariant: 'classic' },
  { id: 'jokic', sport: 'basketball', name: 'Nikola Jokić', shortLabel: 'Jokić #15', jerseyNumber: 15, defaultTeamId: 'bulls', signatureMove: 'Sombor Shuffle', celebrationShout: 'JOKER RAINBOW THREE!', skinTone: '#F1D3B3', hairColor: '#57534E', styleVariant: 'classic' },

  // Badminton Stars
  { id: 'sindhu', sport: 'badminton', name: 'PV Sindhu', shortLabel: 'PV Sindhu', jerseyNumber: 1, defaultTeamId: 'ind_badmin', signatureMove: 'Olympic Jump Smash', celebrationShout: 'SINDHU THUNDER SMASH!', skinTone: '#C89267', hairColor: '#111827', styleVariant: 'power' },
  { id: 'lakshya', sport: 'badminton', name: 'Lakshya Sen', shortLabel: 'Lakshya #9', jerseyNumber: 9, defaultTeamId: 'ind_badmin', signatureMove: 'Acrobatic Cross Smash', celebrationShout: 'LAKSHYA CROSS WINNER!', skinTone: '#D69E72', hairColor: '#1E1B18', styleVariant: 'acrobatic' },
  { id: 'axelsen', sport: 'badminton', name: 'Viktor Axelsen', shortLabel: 'Axelsen #1', jerseyNumber: 1, defaultTeamId: 'den_badmin', signatureMove: 'Steep Sky Smash', celebrationShout: 'AXELSEN STEEP SMASH!', skinTone: '#F1D3B3', hairColor: '#D97706', styleVariant: 'power' },
  { id: 'marin', sport: 'badminton', name: 'Carolina Marín', shortLabel: 'Marín #3', jerseyNumber: 3, defaultTeamId: 'jpn_badmin', signatureMove: 'Fierce Left-Hand Smash', celebrationShout: 'MARÍN RALLY WINNER!', skinTone: '#F1D3B3', hairColor: '#78350F', styleVariant: 'speed' },
  { id: 'tai', sport: 'badminton', name: 'Tai Tzu-ying', shortLabel: 'Tai #1', jerseyNumber: 1, defaultTeamId: 'ina_badmin', signatureMove: 'Deceptive Net Drop', celebrationShout: 'MAGIC DECEPTIVE DROP!', skinTone: '#E8C5A5', hairColor: '#1C1917', styleVariant: 'acrobatic' },

  // Track & Athletics Stars
  { id: 'neeraj', sport: 'track', name: 'Neeraj Chopra', shortLabel: 'Neeraj #1', jerseyNumber: 1, defaultTeamId: 'ind_track', signatureMove: 'Golden Sprint Turbo', celebrationShout: 'GOLDEN HURDLE CLEAR!', skinTone: '#D69E72', hairColor: '#1C1917', styleVariant: 'power' },
  { id: 'bolt', sport: 'track', name: 'Usain Bolt', shortLabel: 'Bolt 9.58', jerseyNumber: 9, defaultTeamId: 'jam_track', signatureMove: 'Lightning Bolt Finish', celebrationShout: 'LIGHTNING BOLT SPRINT!', skinTone: '#7D4E35', hairColor: '#111827', styleVariant: 'speed' },
  { id: 'hima', sport: 'track', name: 'Hima Das', shortLabel: 'Hima #4', jerseyNumber: 4, defaultTeamId: 'ind_track', signatureMove: 'Dhing Express Dash', celebrationShout: 'DHING EXPRESS SURGE!', skinTone: '#C89267', hairColor: '#111827', styleVariant: 'speed' },
  { id: 'lyles', sport: 'track', name: 'Noah Lyles', shortLabel: 'Lyles #1', jerseyNumber: 1, defaultTeamId: 'usa_track', signatureMove: 'Top-Gear Finish', celebrationShout: 'WORLD CHAMP SPRINT!', skinTone: '#8D5B3E', hairColor: '#111827', styleVariant: 'acrobatic' },
];

export function getStarsForSport(sport: ArenaSportKey): SportsStarProfile[] {
  return SPORTS_STARS.filter((s) => s.sport === sport);
}

export function getTeamsForSport(sport: ArenaSportKey): SportsTeamProfile[] {
  return SPORTS_TEAMS.filter((t) => t.sport === sport);
}

export function findSportStar(sport: ArenaSportKey, starId?: string): SportsStarProfile {
  const list = getStarsForSport(sport);
  return list.find((s) => s.id === starId) || list[0];
}

export function findSportTeam(sport: ArenaSportKey, teamId?: string): SportsTeamProfile {
  const list = getTeamsForSport(sport);
  return list.find((t) => t.id === teamId) || list[0];
}

export interface TournamentMatchup {
  roundIndex: 0 | 1 | 2;
  roundName: 'Quarterfinal' | 'Semifinal' | 'Grand Final';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  rivalTeam: SportsTeamProfile;
  rivalStar: SportsStarProfile;
  questionsPerMatch: number;
}

export function buildTournamentBracket(
  sport: ArenaSportKey,
  userTeamId: string,
  userStarId: string
): TournamentMatchup[] {
  const teams = getTeamsForSport(sport).filter((t) => t.id !== userTeamId);
  const stars = getStarsForSport(sport).filter((s) => s.id !== userStarId);

  const pickTeam = (idx: number): SportsTeamProfile =>
    teams[idx % Math.max(1, teams.length)] || getTeamsForSport(sport)[0];
  const pickStar = (idx: number): SportsStarProfile =>
    stars[idx % Math.max(1, stars.length)] || getStarsForSport(sport)[0];

  return [
    {
      roundIndex: 0,
      roundName: 'Quarterfinal',
      difficulty: 'Easy',
      rivalTeam: pickTeam(0),
      rivalStar: pickStar(0),
      questionsPerMatch: 3,
    },
    {
      roundIndex: 1,
      roundName: 'Semifinal',
      difficulty: 'Medium',
      rivalTeam: pickTeam(1),
      rivalStar: pickStar(1),
      questionsPerMatch: 4,
    },
    {
      roundIndex: 2,
      roundName: 'Grand Final',
      difficulty: 'Hard',
      rivalTeam: pickTeam(2),
      rivalStar: pickStar(2),
      questionsPerMatch: 4,
    },
  ];
}
