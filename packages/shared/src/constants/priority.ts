export const Priority = {
  P0: 'P0',
  P1: 'P1',
  P2: 'P2',
} as const

export type Priority = (typeof Priority)[keyof typeof Priority]

export const PRIORITY_LABELS: Record<Priority, string> = {
  [Priority.P0]: '紧急',
  [Priority.P1]: '重要',
  [Priority.P2]: '一般',
}

export const PRIORITY_COLORS: Record<Priority, string> = {
  [Priority.P0]: '#DC2626',
  [Priority.P1]: '#EAB308',
  [Priority.P2]: '#A3A3A3',
}
