import { useMemo } from 'react'
import { FloraCard } from '../../components/dsgb/FloraCard'
import { FloraSectionHead } from '../../components/dsgb/FloraSectionHead'
import { useConfirmedActions } from '../../context/ConfirmedActionsContext'
import { HealthBadge } from '../../components/Badges'
import { RecorteEmpty } from '../../components/RecorteEmpty'
import { usePortfolioFilters } from '../../context/FilterContext'

export function MpfProjectionPage() {
  const { confirmed, mpfStatusBySku } = useConfirmedActions()
  const { filteredSkus } = usePortfolioFilters()

  const stats = useMemo(() => {
    const totalGmv = filteredSkus.reduce((a, s) => a + s.gmv, 0)
    const outIds = new Set(
      confirmed
        .filter(
          (c) =>
            c.action === 'Sinalizar desativação' && mpfStatusBySku[c.skuId] === 'aceito',
        )
        .map((c) => c.skuId),
    )
    const outSkus = filteredSkus
      .filter((s) => outIds.has(s.id))
      .sort((a, b) => b.gmv - a.gmv)
    const outGmv = outSkus.reduce((a, s) => a + s.gmv, 0)
    const outMargin =
      outGmv > 0 ? outSkus.reduce((a, s) => a + s.gmv * s.margin, 0) / outGmv : 0
    const keepGmv = totalGmv - outGmv
    const launchesMm = 18.4
    const projected = keepGmv + launchesMm
    return {
      totalGmv,
      outCount: outSkus.length,
      outGmv,
      outMargin,
      outSkus,
      keepGmv,
      launchesMm,
      projected,
      pecDelta: projected - totalGmv,
    }
  }, [confirmed, filteredSkus, mpfStatusBySku])

  if (filteredSkus.length === 0) {
    return (
      <div className="page dx-page">
        <RecorteEmpty />
      </div>
    )
  }

  return (
    <div className="page dx-page">
      <section className="gport-kpi-grid gport-kpi-grid--4" aria-label="Projeção consolidada">
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">Portfólio ativo (hoje)</p>
          <p className="gport-kpi-value">R$ {stats.totalGmv.toFixed(1)} MM</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">
            Saídas aceitas no consenso
            <span
              className="gport-kpi-tip"
              tabIndex={0}
              aria-label={`${stats.outCount} SKUs · margem ${stats.outMargin.toFixed(0)}%`}
            >
              ?
              <span className="gport-kpi-tip-pop" role="tooltip">
                {stats.outCount} SKUs · margem {stats.outMargin.toFixed(0)}%
              </span>
            </span>
          </p>
          <p className="gport-kpi-value">−{stats.outGmv.toFixed(1)} MM</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">Lançamentos (pipeline mock)</p>
          <p className="gport-kpi-value">+{stats.launchesMm.toFixed(1)} MM</p>
        </article>
        <article className="gport-kpi">
          <span className="gport-kpi-accent" aria-hidden />
          <p className="gport-kpi-label">
            Projeção consolidada
            <span
              className="gport-kpi-tip"
              tabIndex={0}
              aria-label={`Δ vs hoje: ${stats.pecDelta >= 0 ? '+' : ''}${stats.pecDelta.toFixed(1)} MM`}
            >
              ?
              <span className="gport-kpi-tip-pop" role="tooltip">
                Δ vs hoje: {stats.pecDelta >= 0 ? '+' : ''}
                {stats.pecDelta.toFixed(1)} MM
              </span>
            </span>
          </p>
          <p className="gport-kpi-value">R$ {stats.projected.toFixed(1)} MM</p>
        </article>
      </section>

      <FloraCard className="pec-bridge">
        <FloraSectionHead
          as="h3"
          title="Integração com calculadora PEC"
          actions={<span className="proto-pill">Mock</span>}
        />
        <p className="muted">
          Integração com a calculadora PEC fica fora deste MVP. Nada para enviar ainda.
        </p>
        <ul className="pec-checklist">
          <li>✓ Desativações sinalizadas no PPA</li>
          <li>✓ Aceite do consenso neste consolidado</li>
          <li>○ Pipeline de lançamentos validado por categoria</li>
          <li>○ Targets triênio sincronizados com GPLAN</li>
        </ul>
      </FloraCard>

      <FloraCard>
        <FloraSectionHead as="h3" title="Composição da projeção" />
        <div className="projection-bars">
          <div>
            <span>Ativo remanescente</span>
            <div className="bar-track">
              <i style={{ width: `${pct(stats.keepGmv, stats.projected)}%` }} />
            </div>
            <em>R$ {stats.keepGmv.toFixed(1)} MM</em>
          </div>
          <div>
            <span>Lançamentos</span>
            <div className="bar-track">
              <i className="bar-launch" style={{ width: `${pct(stats.launchesMm, stats.projected)}%` }} />
            </div>
            <em>R$ {stats.launchesMm.toFixed(1)} MM</em>
          </div>
          <div>
            <span>Saída (desativações)</span>
            <div className="bar-track">
              <i className="bar-out" style={{ width: `${pct(stats.outGmv, stats.totalGmv || 1)}%` }} />
            </div>
            <em>−R$ {stats.outGmv.toFixed(1)} MM</em>
          </div>
        </div>
      </FloraCard>

      <FloraCard>
        <FloraSectionHead
          as="h3"
          title="SKUs dentro do número de saída"
          description="Só entram SKUs aceitos no consenso"
        />
        {stats.outSkus.length === 0 ? (
          <p className="muted">
            Nada aceito no consenso. O GMV de saída fica em zero.
          </p>
        ) : (
          <div className="table-wrap dx-table-wrap">
            <table className="data-table dx-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Saúde</th>
                  <th>Margem</th>
                  <th>GMV</th>
                </tr>
              </thead>
              <tbody>
                {stats.outSkus.map((sku) => (
                  <tr key={sku.id}>
                    <td>
                      {sku.name}
                      <span className="muted tiny"> · {sku.brand}</span>
                    </td>
                    <td>
                      <HealthBadge value={sku.healthClass} />
                    </td>
                    <td>{sku.margin}%</td>
                    <td>R$ {sku.gmv.toFixed(2)} MM</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted tiny">
          Lançamentos: pipeline mock · não vem do GPLAN. Valor único desta projeção: R${' '}
          {stats.launchesMm.toLocaleString('pt-BR', {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })}{' '}
          MM.
        </p>
      </FloraCard>
    </div>
  )
}

function pct(n: number, total: number) {
  if (!total) return 0
  return Math.min(100, Math.round((n / total) * 100))
}
