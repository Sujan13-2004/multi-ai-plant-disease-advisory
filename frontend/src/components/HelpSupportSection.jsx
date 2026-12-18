import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Headset,
  Landmark,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { translations } from '../i18n/translations';
import {
  HELP_CENTER_URL,
  CONTACT_SUPPORT_URL,
  GOVT_SURVEILLANCE_URL,
} from '../config/supportLinks';
import './HelpSupportSection.css';

export default function HelpSupportSection({ language = 'en' }) {
  const t = translations[language] || translations.en;
  const isKn = String(language || 'en').toLowerCase().startsWith('kn');

  const cards = [
    {
      id: 'icar-iihr',
      badge: t.helpCenterBadge,
      title: t.helpCenterTitle,
      desc: t.helpCenterDesc,
      btnLabel: t.helpCenterBtn,
      url: HELP_CENTER_URL,
      Icon: BookOpen,
    },
    {
      id: 'kisan-sarathi',
      badge: t.contactSupportBadge,
      title: t.contactSupportTitle,
      desc: t.contactSupportDesc,
      btnLabel: t.contactSupportBtn,
      url: CONTACT_SUPPORT_URL,
      Icon: Headset,
    },
    {
      id: 'npss-govt',
      badge: t.govtResourceBadge,
      title: t.govtResourceTitle,
      desc: t.govtResourceDesc,
      btnLabel: t.govtResourceBtn,
      url: GOVT_SURVEILLANCE_URL,
      Icon: Landmark,
    },
  ];

  return (
    <section
      className={`help-support-section ${isKn ? 'help-lang-kn' : ''}`}
      aria-labelledby="help-support-heading"
    >
      <div className="help-support-header">
        <div className="help-official-pill">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>{t.helpSupportOfficialPill}</span>
        </div>
        <h3 id="help-support-heading" className="help-support-title">
          {t.helpSupportHeading}
        </h3>
        <p className="help-support-desc">{t.helpSupportDesc}</p>
      </div>

      <div className="help-support-grid three-cols">
        {cards.map((card) => {
          const IconComponent = card.Icon;
          return (
            <motion.article
              key={card.id}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.18 }}
              className="help-support-card"
            >
              <div className="help-card-body">
                <div className="help-card-head-row">
                  <div className="help-card-icon-wrap" aria-hidden="true">
                    <IconComponent size={21} />
                  </div>
                  <span className="help-card-badge">{card.badge}</span>
                </div>

                <h4 className="help-card-title">{card.title}</h4>
                <p className="help-card-desc">{card.desc}</p>
              </div>

              <div className="help-card-footer">
                <a
                  href={card.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="help-card-btn"
                >
                  <span>{card.btnLabel}</span>
                  <ExternalLink size={14} aria-hidden="true" />
                </a>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
