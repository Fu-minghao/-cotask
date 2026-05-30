import { nanoid } from 'nanoid'
import { INVITE_CODE_LENGTH } from '../config/constants.js'

export function generateInviteCode(): string {
  return nanoid(INVITE_CODE_LENGTH)
}
