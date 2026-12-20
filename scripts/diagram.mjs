// The order fixes the bit assigned to each set. Its label is also the tag used in JSON.
// Each ellipse is followed by its label position, stroke colour and fill colour.
export const sets = [
  ['諧音梗', 'pun',   647.12, 636.02, -96,  612,  325, '#087c68', '#72dfbd'],
  ['冷笑話', 'cold',  745.69, 754.31, -24, 1025,  624, '#246dba', '#8ec7ff'],
  ['dad joke', 'dad', 663.65, 884.61,  48,  871, 1107, '#a86900', '#ffcf50'],
  ['爛梗',   'bad',   514.38, 846.85, 120,  359, 1108, '#c14d38', '#ff9679'],
  ['垃圾話', 'trash', 504.16, 693.21, 192,  205,  627, '#7b4bb0', '#b68ae3']
]

export const radii = { rx: 439.02, ry: 228.29 }
export const tags = sets.map(([name]) => name)
export const ratingBit = 1 << tags.indexOf('爛梗')

export function maskFor(labels) {
  return labels.reduce((mask, label) => mask | (1 << tags.indexOf(label)), 0)
}

// A point in every region. Index 0 is outside all five ellipses when a reader
// switches off the only tag. Smaller scales keep the pin inside narrow regions.
export const positions = [
  [150,320], [721,388], [1006,751], [825,527],
  [903,986], [705,1040], [903,891], [756,957],
  [302,991], [705,486], [377,930], [765,526,.57],
  [583,1077], [633,1043,.57], [475,958], [593,981],
  [200,751], [455,490], [906,765], [843,688],
  [381,590], [436,547,.57], [887,832,.57], [815,851],
  [306,831], [614,523], [354,867,.57], [758,598],
  [387,689], [504,575], [402,811], [615,763]
]
