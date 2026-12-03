import type { ComponentType } from 'react'
import type { ModuleId } from '../lib/modules'
import { CircuitsModule } from './CircuitsModule'
import { FreeFallModule } from './FreeFallModule'
import { PendulumModule } from './PendulumModule'
import { ProjectileModule } from './ProjectileModule'

/** Which module component renders for each id — one entry per rail item. */
export const MODULE_COMPONENTS: Record<ModuleId, ComponentType> = {
  projectile: ProjectileModule,
  'free-fall': FreeFallModule,
  pendulum: PendulumModule,
  circuits: CircuitsModule,
}
