// Faux client Supabase pour travailler le design sans backend : `npm run dev:mock`.
// Branché à la place de ./supabase par l'alias de vite.config.ts quand le mode est « mock ».
// Les écritures sont ignorées (sauf l'univers d'un enfant, les notes des missions et le jeu à gratter) ; `?theme=pirates` choisit l'univers, `?logout` affiche l'écran de connexion.

const params = new URLSearchParams(location.search);
export const supabaseConfigured = true;

const U = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const THEME_SLUGS = ['aventuriers', 'princesses', 'pirates', 'espace', 'dinosaures'];
const themes = THEME_SLUGS.map((slug, i) => ({ id: U(100 + i), slug, name: slug, is_active: true }));
const activeTheme = themes.find((t) => t.slug === params.get('theme')) ?? themes[0];

const FAMILY = U(1), LEA = U(11), TOM = U(12), MIA = U(13);
const day = new Date().toISOString().slice(0, 10);
const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);

const weekEnd = (d: string) => { const x = new Date(`${d}T12:00:00Z`); x.setUTCDate(x.getUTCDate() + ((7 - x.getUTCDay()) % 7)); return x.toISOString().slice(0, 10); };
const note = (n: number, m: number, child_id: string, due_date: string, status: string, weekly = false) =>
  ({ id: U(n), mission_id: U(m), child_id, due_date, status, weekly, claimed_at: new Date().toISOString(), review_note: null });
let order = 0;
const mission = (n: number, title: string, category: string, points: number, icon: string, period: string | null = null, description = '') => ({
  id: U(200 + n), family_id: FAMILY, title, description, category, points, icon, recurrence: { type: 'daily' },
  period, sort_order: ++order, starts_at: null, ends_at: null, requires_approval: true, is_active: true,
});
const rows: Record<string, unknown[]> = {
  family_members: [{ user_id: U(2), families: { id: FAMILY, name: 'Bobo Family', timezone: 'Europe/Paris', active_theme_id: activeTheme.id } }],
  themes,
  family_settings: [{ family_id: FAMILY, dice_enabled: true, dice_quest_threshold: 10, treasure_enabled: true, approval_required: true, settings: {} }],
  children: [
    { id: LEA, family_id: FAMILY, display_name: 'Léa', avatar_key: 'fox', color_key: 'sun', is_active: true, has_pin: true },
    { id: TOM, family_id: FAMILY, display_name: 'Tom', avatar_key: 'panda', color_key: 'sky', is_active: true, has_pin: false, theme_id: U(103) },
    { id: MIA, family_id: FAMILY, display_name: 'Mia', avatar_key: 'unicorn', color_key: 'rose', is_active: true, has_pin: false, theme_id: U(101) },
  ],
  child_wallet_summary: [{ child_id: LEA, family_id: FAMILY, balance: 14, steps: 62 }, { child_id: TOM, family_id: FAMILY, balance: 5, steps: 62 }, { child_id: MIA, family_id: FAMILY, balance: 30, steps: 205 }],
  missions: [
    mission(17, 'Je me prépare sans conflit', 'daily', 1, '😊', 'morning'), mission(18, 'Je réussis mon matin', 'daily', 1, '🌅', 'morning'), mission(22, 'Je respecte les horaires', 'daily', 1, '⏰', 'morning'),
    mission(1, 'Mettre la table', 'daily', 1, '🍽️', 'day'),
    mission(2, 'Ranger ma chambre', 'daily', 1, '🧸', 'day'), mission(3, 'Je mange correctement', 'daily', 1, '🍴', 'day', 'Avec ma fourchette et mon couteau, et je ne me lève pas de table.'),
    mission(9, 'Je me lave les mains', 'daily', 1, '🧼', 'day', 'Avant de manger, après les toilettes, en rentrant de l’école…'), mission(5, 'Pendre mon manteau', 'daily', 1, '🧥', 'day'),
    mission(4, 'Je me brosse les dents', 'daily', 1, '🪥', 'evening'), mission(8, 'Je mets mon pyjama', 'daily', 1, '👘', 'evening'),
    mission(20, 'Je fais un temps de lecture', 'daily', 1, '📖', 'evening'), mission(12, 'Je reste dans mon lit la nuit', 'daily', 1, '🛌', 'evening'),
    mission(6, 'Je maîtrise mes émotions', 'heroic', 3, '🧘'), mission(13, 'Je suis courageux(se)', 'heroic', 3, '🦁'), mission(16, 'Gérer une dispute calmement', 'heroic', 3, '🕊️'),
    mission(7, 'Très bon travail à l’école', 'weekly', 5, '📚'), mission(15, 'Très bon comportement à la maison et en famille', 'weekly', 5, '🏡'),
    mission(21, 'Je fais mes devoirs correctement et sans râler', 'weekly', 3, '✏️'),
  ],
  mission_children: [],
  mission_occurrences: [
    ...[217, 201, 204].map((m, i) => note(300 + i, m, LEA, day, 'approved')), note(303, 202, LEA, day, 'rejected'),
    note(304, 201, TOM, yesterday, 'approved'), note(305, 206, TOM, yesterday, 'claimed'),
    note(306, 207, TOM, weekEnd(day), 'approved', true), note(307, 215, TOM, weekEnd(day), 'approved', true),
  ],
  scratch_cards: [],
  shop_rewards: [
    ['30 min de TV', 5, 'tv'], ['Se coucher 15 minutes plus tard', 5, 'moon'], ['15 min de jeux vidéo sur le téléphone', 10, 'phone'],
    ['Cuisiner avec un parent', 10, 'chef'], ['Choisir le jeu en famille', 5, 'game'], ['Soirée TV', 15, 'popcorn'],
    ['1h de jeux vidéo sur la Switch', 20, 'gamepad'], ['Piscine', 25, 'pool'], ['Bowling', 20, 'bowling'],
    ['Petit cadeau surprise', 30, 'gift'], ['Soirée pyjama avec un(e) ami(e)', 30, 'pajama'], ['Journée « c’est moi qui décide »', 40, 'crown'],
  ].map(([title, cost, image_key], i) => ({ id: U(400 + i), family_id: FAMILY, title, description: '', cost, image_key, stock: null, is_active: true })),
  reward_redemptions: [{ id: U(500), child_id: TOM, reward_id: U(402), cost_snapshot: 10, status: 'requested', requested_at: new Date().toISOString() }],
  family_treasures: [{ id: U(600), family_id: FAMILY, title: 'Le coffre de la famille', target_points: 100, current_points: 48, reward_description: 'Une soirée pizza-cinéma 🍕', status: 'active' }],
  treasure_contributions: [{ id: U(601), treasure_id: U(600), child_id: LEA, amount: 30, created_at: new Date().toISOString() }, { id: U(602), treasure_id: U(600), child_id: TOM, amount: 18, created_at: new Date().toISOString() }],
  points_transactions: [{ id: U(700), child_id: LEA, amount: 5, type: 'chest_reward', description: 'Coffre n°3', created_at: new Date().toISOString() }],
  step_transactions: [{ id: U(710), child_id: LEA, amount: 1, type: 'mission_steps', description: 'Pendre mon manteau', created_at: new Date().toISOString() }],
  chest_claims: [{ child_id: LEA, chest_no: 1, pepites: 0, claimed_at: '' }],
  dice_rolls: [
    { id: U(900), family_id: FAMILY, child_id: LEA, result_key: 'steps2', result_payload: { steps: 2 }, rolled_at: new Date(Date.now() - 86400000).toISOString() },
    { id: U(901), family_id: FAMILY, child_id: TOM, result_key: 'chest2', result_payload: { chest: 2 }, rolled_at: new Date(Date.now() - 3600000).toISOString() },
  ],
  badges: [['petit-aventurier', 'Petit aventurier', 'seedling', 10], ['explorateur', 'Explorateur', 'compass', 75], ['gardien-de-la-maison', 'Gardien de la maison', 'shield', 175], ['heros-confirme', 'Héros confirmé', 'medal', 300], ['maitre-des-missions', 'Maître des missions', 'trophy', 500]]
    .map(([slug, name, icon_key, steps], i) => ({ id: U(800 + i), slug, name, description: 'Bravo !', icon_key, threshold: { steps } })),
  child_badges: [{ child_id: LEA, badge_id: U(800), earned_at: '' }],
};

type Row = Record<string, unknown>;
function query(table: string) {
  let data: unknown = rows[table] ?? [];
  let single = false;
  let patch: Row | null = null;
  const q: Record<string, unknown> = {
    select: () => q, order: () => q, limit: () => q, range: () => q, or: () => q, neq: () => q, lt: () => q, insert: () => q, delete: () => q,
    // écriture directe simulée : l'univers d'un enfant, pour essayer le sélecteur
    update: (p: Row) => { if (table === 'children' && 'theme_id' in p) patch = p; return q; },
    eq: (field: string, value: unknown) => {
      if (patch) rows[table] = (rows[table] as Row[]).map((r) => (r[field] === value ? { ...r, ...patch } : r));
      data = (data as Row[]).filter((r) => !(field in r) || r[field] === value); return q;
    },
    maybeSingle: () => { single = true; return q; }, single: () => { single = true; return q; },
    then: (resolve: (v: unknown) => unknown) => resolve({ data: single ? (data as Row[])[0] ?? null : data, error: null }),
  };
  return q;
}

function review({ p_mission, p_child, p_day, p_status }: Record<string, unknown>) {
  const list = rows.mission_occurrences as Row[];
  const weekly = (rows.missions as Row[]).find((m) => m.id === p_mission)?.category === 'weekly';
  const rest = list.filter((o) => !(o.mission_id === p_mission && o.child_id === p_child && o.due_date === p_day));
  rows.mission_occurrences = p_status ? [...rest, { id: `${p_mission}${p_child}${p_day}`, mission_id: p_mission, child_id: p_child, due_date: p_day, status: p_status, weekly, claimed_at: '', review_note: null }] : rest;
  return null;
}
function scratchState(child: string) {
  const end = weekEnd(day);
  const progress = (rows.mission_occurrences as Row[]).filter((o) => o.child_id === child && o.weekly && o.due_date === end && o.status === 'approved').length;
  const scratched = (rows.scratch_cards as Row[]).some((c) => c.child_id === child);
  return { eligible: progress >= 2 && !scratched, scratched, week_end: end, progress, threshold: 2 };
}
function scratch(child_id: string, picked: number) {
  const cells = ['steps2', 'lose', 'pep1', 'chest2', 'steps1', 'pep2'];
  const gain: Record<string, Row> = { lose: {}, steps1: { steps: 1 }, steps2: { steps: 2 }, pep1: { pepites: 1 }, pep2: { pepites: 2 }, chest2: { chest: 2 } };
  const card = { id: `card${child_id}`, child_id, week_end: weekEnd(day), cells, picked, result_key: cells[picked], result_payload: gain[cells[picked]], scratched_at: new Date().toISOString() };
  rows.scratch_cards = [...(rows.scratch_cards as Row[]), card];
  return card;
}

const session = { user: { id: U(2), user_metadata: { full_name: 'Justin' } } };
export const supabase = {
  from: (t: string) => query(t),
  schema: () => supabase,
  rpc: (name: string, args: Record<string, unknown> = {}) => Promise.resolve({
    data: name === 'verify_child_pin' ? args.p_pin === '1234' : name === 'verify_parent_pin' ? args.p_pin === '0000' : name === 'parent_pin_is_default' ? true
      : name === 'dice_eligibility' ? { enabled: true, eligible: true, rolled: false, progress: 10, threshold: 10 }
      : name === 'roll_dice' ? { id: 'r', result_key: 'pep2', result_payload: { pepites: 2 } }
      : name === 'review_mission' ? review(args) : name === 'scratch_eligibility' ? scratchState(String(args.p_child)) : name === 'play_scratch' ? scratch(String(args.p_child), Number(args.p_cell)) : null,
    error: null,
  }),
  auth: {
    getSession: () => Promise.resolve({ data: { session: params.has('logout') ? null : session } }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
    signOut: () => Promise.resolve({}),
    signInWithOAuth: () => Promise.resolve({ error: null }),
  },
};
