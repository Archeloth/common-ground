import type { GameState, NeighborhoodDef } from '../game/types'
import { kindById, loadKinds } from '../game/kinds'
import { satisfactionOf, visibleNeeds } from '../game/satisfaction'
import { loadScenario } from '../game/scenario'
import { expiredSlots } from '../game/expiry'
import { satisfactionTier } from './satisfactionTier'
import { t } from './i18n'
import NeedIcon from './NeedIcon'
import { NEED_COLORS } from './render/colors'
import { needLabel } from './needLabel'

const kinds = loadKinds()

// The hover card on the map (Milestone 8.5 playtest feedback: "some
// satisfaction stats on hover over a district"): satisfaction with its tier
// word, engagement, the weakest need, six mini bars and a lapsed-project note.
export default function HoverChip({ neighborhood, state }: { neighborhood: NeighborhoodDef; state: GameState }) {
  const sim = state.neighborhoods[neighborhood.id]
  const needs = sim?.needs ?? neighborhood.needs
  const satisfaction = sim?.satisfaction ?? satisfactionOf(neighborhood.needs, loadScenario().needWeights)
  const tier = satisfactionTier(satisfaction)
  const engagement = state.engagement[neighborhood.id] ?? neighborhood.engagement
  const shown = visibleNeeds(loadScenario())
  const weakest = shown.reduce((a, b) => (needs[a] <= needs[b] ? a : b))
  const lapsed = expiredSlots(state, neighborhood.id).length

  // Laid out as a plant label: who the district is on the left, its six needs
  // as a little row of bars on the right, each with its icon underneath.
  return (
    <div className="neighborhood-chip" role="status">
      <span className="chip-text">
        <strong className="chip-name">{neighborhood.name}</strong>
        <span className="chip-subtitle">
          {t('chip.subtitle', {
            kind: kindById(kinds, neighborhood.kind).name,
            residents: neighborhood.residents.toLocaleString('en-GB'),
          })}
        </span>
        <span className="chip-stats">
          <span>
            <span className={`tier-dot tier-${tier}`} aria-hidden="true" />{' '}
            {t('chip.satisfaction', { value: Math.round(satisfaction), tier: t(`tier.${tier}`) })}
          </span>
          <span>{t('chip.engagement', { value: Math.round(engagement) })}</span>
        </span>
        <span className="chip-weakest">
          <NeedIcon need={weakest} size={12} />{' '}
          {t('chip.weakest', { need: needLabel(weakest), pct: Math.round(needs[weakest] * 100) })}
        </span>
        {lapsed > 0 && <span className="chip-lapsed">⌛ {t('chip.lapsed', { count: lapsed })}</span>}
      </span>
      <span className="chip-bars" aria-hidden="true">
        {shown.map((need) => (
          <span key={need} className="chip-bar-col" title={needLabel(need)}>
            <span className="chip-bar">
              <span
                className="chip-bar-fill"
                style={{ height: `${Math.round(needs[need] * 100)}%`, background: NEED_COLORS[need] }}
              />
            </span>
            <NeedIcon need={need} size={11} />
          </span>
        ))}
      </span>
    </div>
  )
}
