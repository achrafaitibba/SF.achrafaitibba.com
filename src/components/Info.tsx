import type { SpotConfig } from '../config';
import { useI18n } from '../i18n';

export function HowToRead({ spot }: { spot: SpotConfig }) {
  const { t, spotName } = useI18n();
  const localSpot = spotName(spot.name, spot.slug);
  return (
    <section className="section info" aria-labelledby="read-title">
      <div className="section-head">
        <h2 id="read-title">{t('info.title')}</h2>
      </div>
      <dl className="info-grid">
        <div>
          <dt>{t('info.term.swell')}</dt>
          <dd>{t('info.text.swell')}</dd>
        </div>
        <div>
          <dt>{t('info.term.period')}</dt>
          <dd>{t('info.text.period')}</dd>
        </div>
        <div>
          <dt>{t('info.term.chop')}</dt>
          <dd>{t('info.text.chop')}</dd>
        </div>
        <div>
          <dt>{t('info.term.current')}</dt>
          <dd>{t('info.text.current')}</dd>
        </div>
        <div>
          <dt>{t('info.term.tide')}</dt>
          <dd>{t('info.text.tide', { spot: localSpot })}</dd>
        </div>
        <div>
          <dt>{t('info.term.time')}</dt>
          <dd>{t('info.text.time')}</dd>
        </div>
        <div>
          <dt>{t('info.term.visibility')}</dt>
          <dd>{t('info.text.visibility')}</dd>
        </div>
        <div>
          <dt>{t('info.term.fish')}</dt>
          <dd>{t('info.text.fish')}</dd>
        </div>
        <div>
          <dt>{t('info.term.hunt')}</dt>
          <dd>{t('info.text.hunt')}</dd>
        </div>
      </dl>
    </section>
  );
}

export function AboutData({ spot }: { spot: SpotConfig }) {
  const { t, n2, spotName } = useI18n();
  const localSpot = spotName(spot.name, spot.slug);
  return (
    <section className="section info" aria-labelledby="about-title">
      <div className="section-head">
        <h2 id="about-title">{t('about.title')}</h2>
        <p className="muted">{t('about.lede')}</p>
      </div>
      <div className="about-grid">
        <div>
          <h3>{t('about.liveHeading')}</h3>
          <ul>
            <li>{t('about.live1')}</li>
            <li>{t('about.live2')}</li>
            <li>{t('about.live3')}</li>
          </ul>
          <p className="muted small">
            {t('about.dataBefore')}
            <a href="https://open-meteo.com/" target="_blank" rel="noreferrer noopener">
              Open-Meteo.com
            </a>
            {t('about.dataAfter')}
          </p>
        </div>
        <div>
          <h3>{t('about.computedHeading')}</h3>
          <ul>
            <li>{t('about.computed1')}</li>
            <li>{t('about.computed2')}</li>
            <li>{t('about.computed3')}</li>
            <li>{t('about.computed4')}</li>
            <li>{t('about.computed5')}</li>
            <li>{t('about.computed6')}</li>
            <li>{t('about.computed7')}</li>
          </ul>
        </div>
        <div>
          <h3>{t('about.calibration', { spot: localSpot })}</h3>
          <p className="small">{t('about.calibrationText')}</p>
          <dl className="kv compact">
            <div>
              <dt>{t('about.chartDatum')}</dt>
              <dd>{n2(spot.datum)} {t('unit.m')}</dd>
            </div>
            <div>
              <dt>{t('about.timeCorrection')}</dt>
              <dd>+{spot.tideShiftMin} {t('unit.min')}</dd>
            </div>
            <div>
              <dt>{t('about.amplitudeScale')}</dt>
              <dd>×{n2(spot.tideScale)}</dd>
            </div>
            <div>
              <dt>{t('about.coefUnit')}</dt>
              <dd>
                {spot.coefficientUnit != null
                  ? `${n2(spot.coefficientUnit)} ${t('unit.m')}`
                  : t('about.notPublished')}
              </dd>
            </div>
          </dl>
          <p className="muted small">
            {t('about.noteBefore')}
            <code>src/config.ts</code>
            {t('about.noteBetween')}
            <code>PARITY.md</code>
            {t('about.noteAfter')}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Footer({ spot }: { spot: SpotConfig }) {
  const { t, spotName, formatDateTime } = useI18n();
  const localSpot = spotName(spot.name, spot.slug);
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <p>
          <strong>{t('footer.title', { spot: localSpot })}</strong> {t('footer.dataBefore')}
          <a href="https://open-meteo.com/" target="_blank" rel="noreferrer noopener">
            Open-Meteo
          </a>
          {t('footer.dataAfter')}
        </p>
        <p className="small">{t('footer.disclaimer')}</p>
        <p className="small muted">
          <a href="/species.html">{t('footer.guide')}</a> ·{' '}
          {t('footer.updated', { date: formatDateTime(Date.now()) })}
        </p>
      </div>
    </footer>
  );
}
