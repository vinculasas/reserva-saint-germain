
"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";

type Language = "es" | "en" | "fr" | "pt" | "de" | "it";

const translations = {
  es: {
    language: "ESPAÑOL",
    back: "← Reserva de Saint-Germain",
    title: "Política de tratamiento de datos personales",
    warningTitle: "BORRADOR PENDIENTE DE REVISIÓN JURÍDICA.",
    warning: "Esta política no debe considerarse definitiva hasta completar los datos pendientes y verificar su conformidad con la normativa colombiana.",
    sections: [
      {
        title: "1. Responsable del tratamiento",
        paragraphs: [
          "El responsable del tratamiento de los datos personales recolectados a través del sitio web de Reserva de Saint-Germain es VINCULA S.A.S., identificada con NIT 902110709, con domicilio en Bogotá D. C., Colombia.",
          "Correo electrónico: vinculasas@gmail.com\nWhatsApp: +57 312 402 2013",
          "La atención de solicitudes se realiza mediante canales virtuales. La dirección legal de notificaciones y los demás datos de identificación exigibles están pendientes de validación antes de la publicación definitiva."
        ]
      },
      {
        title: "2. Datos que podemos recolectar",
        paragraphs: ["En el formulario de suscripción podemos solicitar:"],
        items: [
          "Nombre.",
          "Correo electrónico.",
          "Número de WhatsApp, si la persona decide proporcionarlo.",
          "Intereses relacionados con el proyecto.",
          "Fecha y constancia de las autorizaciones otorgadas."
        ]
      },
      {
        title: "3. Finalidades del tratamiento",
        paragraphs: ["Los datos podrán ser tratados para:"],
        items: [
          "Gestionar solicitudes de información sobre Reserva de Saint-Germain.",
          "Atender consultas relacionadas con disponibilidad y características del proyecto.",
          "Responder solicitudes de contacto y agendar visitas cuando sean solicitadas.",
          "Administrar las suscripciones y conservar el registro de las autorizaciones.",
          "Enviar información comercial y novedades únicamente cuando exista autorización específica para ello."
        ]
      },
      {
        title: "4. Derechos de los titulares",
        paragraphs: [
          "El titular de los datos personales tiene derecho a conocer, actualizar y rectificar sus datos; solicitar prueba de la autorización; conocer el uso dado a sus datos; presentar consultas y reclamos; solicitar la revocatoria de la autorización o supresión de los datos cuando proceda, y acudir ante la Superintendencia de Industria y Comercio una vez agotado el trámite de consulta o reclamo ante el responsable, cuando corresponda."
        ]
      },
      {
        title: "5. Canales para consultas y reclamos",
        paragraphs: [
          "Las solicitudes relacionadas con datos personales podrán enviarse a:"
        ]
      },
      {
        title: "6. Autorización",
        paragraphs: [
          "La recolección y tratamiento de datos personales se realizarán previa autorización informada, expresa y verificable del titular, salvo las excepciones legales. La autorización para recibir información comercial será independiente y opcional."
        ]
      },
      {
        title: "7. Conservación y seguridad",
        paragraphs: [
          "VINCULA S.A.S. adoptará medidas de seguridad razonables para proteger la información contra pérdida, acceso, uso o divulgación no autorizados.",
          "Los períodos de conservación, los criterios de eliminación y los procedimientos internos de seguridad deberán definirse y documentarse antes de aprobar esta política."
        ]
      },
      {
        title: "8. Modificaciones",
        paragraphs: [
          "Cualquier modificación de esta política será publicada en esta página, indicando la fecha de actualización y los cambios correspondientes."
        ]
      }
    ],
    statusTitle: "Estado del documento",
    version: "Versión preliminar: 31 de diciembre de 2026.",
    status: "Estado: pendiente de revisión jurídica y validación de los datos de contacto legal.",
    email: "Correo:",
    whatsapp: "WhatsApp:",
    footer: "Volver a Reserva de Saint-Germain"
  },
  en: {
    language: "ENGLISH",
    back: "← Reserva de Saint-Germain",
    title: "Personal Data Processing Policy",
    warningTitle: "DRAFT PENDING LEGAL REVIEW.",
    warning: "This policy should not be considered final until the outstanding information has been completed and its compliance with Colombian regulations has been verified.",
    sections: [
      {
        title: "1. Data Controller",
        paragraphs: [
          "The controller of the personal data collected through the Reserva de Saint-Germain website is VINCULA S.A.S., identified by Tax ID (NIT) 902110709, domiciled in Bogotá D.C., Colombia.",
          "Email: vinculasas@gmail.com\nWhatsApp: +57 312 402 2013",
          "Requests are handled through virtual channels. The legal notification address and any other required identification details remain subject to verification before final publication."
        ]
      },
      {
        title: "2. Data We May Collect",
        paragraphs: ["The subscription form may request the following information:"],
        items: [
          "Name.",
          "Email address.",
          "WhatsApp number, if the person chooses to provide it.",
          "Interests related to the project.",
          "Date and record of the authorizations granted."
        ]
      },
      {
        title: "3. Purposes of Processing",
        paragraphs: ["Personal data may be processed for the following purposes:"],
        items: [
          "Managing requests for information about Reserva de Saint-Germain.",
          "Responding to inquiries about availability and project features.",
          "Responding to contact requests and scheduling visits when requested.",
          "Managing subscriptions and retaining records of authorizations.",
          "Sending commercial information and updates only when specific authorization has been granted."
        ]
      },
      {
        title: "4. Data Subject Rights",
        paragraphs: [
          "Data subjects have the right to access, update and correct their personal data; request proof of authorization; learn how their data is used; submit inquiries and complaints; request withdrawal of authorization or deletion of their data where applicable; and, where appropriate, approach the Superintendence of Industry and Commerce after completing the applicable inquiry or complaint procedure with the controller."
        ]
      },
      {
        title: "5. Channels for Inquiries and Complaints",
        paragraphs: [
          "Requests concerning personal data may be submitted through the following channels:"
        ]
      },
      {
        title: "6. Authorization",
        paragraphs: [
          "Personal data will be collected and processed with the data subject's prior, informed, express and verifiable authorization, except where legal exceptions apply. Authorization to receive commercial information will be separate and optional."
        ]
      },
      {
        title: "7. Data Retention and Security",
        paragraphs: [
          "VINCULA S.A.S. will adopt reasonable security measures to protect information against loss, unauthorized access, use or disclosure.",
          "Retention periods, deletion criteria and internal security procedures must be defined and documented before this policy is approved."
        ]
      },
      {
        title: "8. Changes",
        paragraphs: [
          "Any changes to this policy will be published on this page, indicating the update date and the corresponding changes."
        ]
      }
    ],
    statusTitle: "Document Status",
    version: "Preliminary version: December 31, 2026.",
    status: "Status: pending legal review and verification of legal contact details.",
    email: "Email:",
    whatsapp: "WhatsApp:",
    footer: "Return to Reserva de Saint-Germain"
  },
  fr: {
    language: "FRANÇAIS",
    back: "← Reserva de Saint-Germain",
    title: "Politique de traitement des données personnelles",
    warningTitle: "PROJET EN ATTENTE D’EXAMEN JURIDIQUE.",
    warning: "Cette politique ne doit pas être considérée comme définitive tant que les informations en attente n’ont pas été complétées et que sa conformité à la réglementation colombienne n’a pas été vérifiée.",
    sections: [
      {
        title: "1. Responsable du traitement",
        paragraphs: [
          "Le responsable du traitement des données personnelles collectées sur le site de Reserva de Saint-Germain est VINCULA S.A.S., identifiée par le NIT 902110709, domiciliée à Bogotá D. C., Colombie.",
          "Courriel : vinculasas@gmail.com\nWhatsApp : +57 312 402 2013",
          "Les demandes sont traitées par des canaux virtuels. L’adresse légale de notification et les autres informations d’identification requises doivent être vérifiées avant la publication définitive."
        ]
      },
      {
        title: "2. Données susceptibles d’être collectées",
        paragraphs: ["Le formulaire d’inscription peut demander les informations suivantes :"],
        items: [
          "Nom.",
          "Adresse électronique.",
          "Numéro WhatsApp, si la personne choisit de le communiquer.",
          "Centres d’intérêt liés au projet.",
          "Date et preuve des autorisations accordées."
        ]
      },
      {
        title: "3. Finalités du traitement",
        paragraphs: ["Les données peuvent être traitées aux fins suivantes :"],
        items: [
          "Gérer les demandes d’information concernant Reserva de Saint-Germain.",
          "Répondre aux questions relatives à la disponibilité et aux caractéristiques du projet.",
          "Répondre aux demandes de contact et organiser des visites lorsqu’elles sont sollicitées.",
          "Gérer les inscriptions et conserver la preuve des autorisations.",
          "Envoyer des informations commerciales et des actualités uniquement lorsqu’une autorisation spécifique a été accordée."
        ]
      },
      {
        title: "4. Droits des personnes concernées",
        paragraphs: [
          "La personne concernée a le droit de connaître, mettre à jour et rectifier ses données ; de demander la preuve de son autorisation ; de connaître l’utilisation faite de ses données ; de présenter des demandes et réclamations ; de demander le retrait de son autorisation ou la suppression de ses données lorsque cela est applicable ; et, le cas échéant, de saisir la Surintendance de l’industrie et du commerce après avoir suivi la procédure applicable auprès du responsable."
        ]
      },
      {
        title: "5. Canaux pour les demandes et réclamations",
        paragraphs: [
          "Les demandes relatives aux données personnelles peuvent être envoyées par les moyens suivants :"
        ]
      },
      {
        title: "6. Autorisation",
        paragraphs: [
          "La collecte et le traitement des données personnelles seront effectués avec l’autorisation préalable, éclairée, expresse et vérifiable de la personne concernée, sauf exceptions légales. L’autorisation de recevoir des informations commerciales sera distincte et facultative."
        ]
      },
      {
        title: "7. Conservation et sécurité",
        paragraphs: [
          "VINCULA S.A.S. adoptera des mesures de sécurité raisonnables afin de protéger les informations contre la perte, l’accès, l’utilisation ou la divulgation non autorisés.",
          "Les durées de conservation, les critères de suppression et les procédures internes de sécurité devront être définis et documentés avant l’approbation de cette politique."
        ]
      },
      {
        title: "8. Modifications",
        paragraphs: [
          "Toute modification de cette politique sera publiée sur cette page, avec la date de mise à jour et les changements correspondants."
        ]
      }
    ],
    statusTitle: "État du document",
    version: "Version préliminaire : 31 décembre 2026.",
    status: "État : en attente d’examen juridique et de validation des coordonnées légales.",
    email: "Courriel :",
    whatsapp: "WhatsApp :",
    footer: "Retour à Reserva de Saint-Germain"
  },
  pt: {
    language: "PORTUGUÊS",
    back: "← Reserva de Saint-Germain",
    title: "Política de tratamento de dados pessoais",
    warningTitle: "RASCUNHO PENDENTE DE REVISÃO JURÍDICA.",
    warning: "Esta política não deve ser considerada definitiva até que as informações pendentes sejam completadas e sua conformidade com a legislação colombiana seja verificada.",
    sections: [
      {
        title: "1. Responsável pelo tratamento",
        paragraphs: [
          "O responsável pelo tratamento dos dados pessoais coletados por meio do site da Reserva de Saint-Germain é a VINCULA S.A.S., identificada pelo NIT 902110709, com domicílio em Bogotá D. C., Colômbia.",
          "E-mail: vinculasas@gmail.com\nWhatsApp: +57 312 402 2013",
          "O atendimento das solicitações é realizado por canais virtuais. O endereço legal para notificações e os demais dados de identificação exigidos estão pendentes de validação antes da publicação definitiva."
        ]
      },
      {
        title: "2. Dados que podemos coletar",
        paragraphs: ["No formulário de inscrição, podemos solicitar:"],
        items: [
          "Nome.",
          "Endereço de e-mail.",
          "Número de WhatsApp, caso a pessoa decida fornecê-lo.",
          "Interesses relacionados ao projeto.",
          "Data e comprovante das autorizações concedidas."
        ]
      },
      {
        title: "3. Finalidades do tratamento",
        paragraphs: ["Os dados poderão ser tratados para:"],
        items: [
          "Gerenciar solicitações de informações sobre a Reserva de Saint-Germain.",
          "Atender consultas relacionadas à disponibilidade e às características do projeto.",
          "Responder a solicitações de contato e agendar visitas quando solicitadas.",
          "Administrar as inscrições e manter o registro das autorizações.",
          "Enviar informações comerciais e novidades somente quando houver autorização específica."
        ]
      },
      {
        title: "4. Direitos dos titulares",
        paragraphs: [
          "O titular dos dados pessoais tem o direito de conhecer, atualizar e corrigir seus dados; solicitar comprovação da autorização; conhecer o uso dado aos seus dados; apresentar consultas e reclamações; solicitar a revogação da autorização ou a exclusão dos dados quando aplicável; e, quando cabível, recorrer à Superintendência de Indústria e Comércio após concluir o procedimento pertinente junto ao responsável."
        ]
      },
      {
        title: "5. Canais para consultas e reclamações",
        paragraphs: [
          "As solicitações relacionadas aos dados pessoais podem ser enviadas pelos seguintes canais:"
        ]
      },
      {
        title: "6. Autorização",
        paragraphs: [
          "A coleta e o tratamento de dados pessoais serão realizados mediante autorização prévia, informada, expressa e verificável do titular, salvo as exceções legais. A autorização para receber informações comerciais será independente e opcional."
        ]
      },
      {
        title: "7. Conservação e segurança",
        paragraphs: [
          "A VINCULA S.A.S. adotará medidas razoáveis de segurança para proteger as informações contra perda, acesso, uso ou divulgação não autorizados.",
          "Os períodos de conservação, os critérios de exclusão e os procedimentos internos de segurança deverão ser definidos e documentados antes da aprovação desta política."
        ]
      },
      {
        title: "8. Alterações",
        paragraphs: [
          "Qualquer alteração desta política será publicada nesta página, indicando a data de atualização e as respectivas mudanças."
        ]
      }
    ],
    statusTitle: "Estado do documento",
    version: "Versão preliminar: 31 de dezembro de 2026.",
    status: "Estado: pendente de revisão jurídica e validação dos dados de contato legal.",
    email: "E-mail:",
    whatsapp: "WhatsApp:",
    footer: "Voltar à Reserva de Saint-Germain"
  },
  de: {
    language: "DEUTSCH",
    back: "← Reserva de Saint-Germain",
    title: "Richtlinie zur Verarbeitung personenbezogener Daten",
    warningTitle: "ENTWURF – JURISTISCHE PRÜFUNG AUSSTEHEND.",
    warning: "Diese Richtlinie ist erst dann als endgültig anzusehen, wenn die noch fehlenden Angaben ergänzt und ihre Übereinstimmung mit den kolumbianischen Vorschriften überprüft wurde.",
    sections: [
      {
        title: "1. Verantwortlicher für die Datenverarbeitung",
        paragraphs: [
          "Verantwortlich für die Verarbeitung der über die Website von Reserva de Saint-Germain erhobenen personenbezogenen Daten ist VINCULA S.A.S., identifiziert durch die Steuernummer NIT 902110709, mit Sitz in Bogotá D. C., Kolumbien.",
          "E-Mail: vinculasas@gmail.com\nWhatsApp: +57 312 402 2013",
          "Anfragen werden über virtuelle Kanäle bearbeitet. Die gesetzliche Zustellanschrift und weitere erforderliche Identifikationsangaben müssen vor der endgültigen Veröffentlichung noch überprüft werden."
        ]
      },
      {
        title: "2. Daten, die wir erheben können",
        paragraphs: ["Im Anmeldeformular können folgende Angaben abgefragt werden:"],
        items: [
          "Name.",
          "E-Mail-Adresse.",
          "WhatsApp-Nummer, sofern die Person diese freiwillig angibt.",
          "Interessen im Zusammenhang mit dem Projekt.",
          "Datum und Nachweis der erteilten Einwilligungen."
        ]
      },
      {
        title: "3. Zwecke der Datenverarbeitung",
        paragraphs: ["Die Daten können zu folgenden Zwecken verarbeitet werden:"],
        items: [
          "Bearbeitung von Informationsanfragen zu Reserva de Saint-Germain.",
          "Beantwortung von Fragen zur Verfügbarkeit und zu den Merkmalen des Projekts.",
          "Beantwortung von Kontaktanfragen und Vereinbarung von Besichtigungen auf Anfrage.",
          "Verwaltung der Anmeldungen und Aufbewahrung der Einwilligungsnachweise.",
          "Versand kommerzieller Informationen und Neuigkeiten nur bei Vorliegen einer ausdrücklichen gesonderten Einwilligung."
        ]
      },
      {
        title: "4. Rechte der betroffenen Personen",
        paragraphs: [
          "Betroffene Personen haben das Recht, ihre Daten einzusehen, zu aktualisieren und berichtigen zu lassen; einen Nachweis der Einwilligung anzufordern; Informationen über die Verwendung ihrer Daten zu erhalten; Anfragen und Beschwerden einzureichen; gegebenenfalls die Einwilligung zu widerrufen oder die Löschung ihrer Daten zu verlangen; und sich, soweit zutreffend, nach Abschluss des entsprechenden Verfahrens beim Verantwortlichen an die kolumbianische Superintendencia de Industria y Comercio zu wenden."
        ]
      },
      {
        title: "5. Kontakt für Anfragen und Beschwerden",
        paragraphs: [
          "Anfragen zum Umgang mit personenbezogenen Daten können über folgende Kanäle eingereicht werden:"
        ]
      },
      {
        title: "6. Einwilligung",
        paragraphs: [
          "Die Erhebung und Verarbeitung personenbezogener Daten erfolgt mit vorheriger, informierter, ausdrücklicher und nachweisbarer Einwilligung der betroffenen Person, sofern keine gesetzliche Ausnahme gilt. Die Einwilligung zum Erhalt kommerzieller Informationen ist gesondert und freiwillig."
        ]
      },
      {
        title: "7. Speicherung und Sicherheit",
        paragraphs: [
          "VINCULA S.A.S. wird angemessene Sicherheitsmaßnahmen ergreifen, um Informationen vor Verlust sowie vor unbefugtem Zugriff, Gebrauch oder Offenlegung zu schützen.",
          "Aufbewahrungsfristen, Löschkriterien und interne Sicherheitsverfahren müssen vor der Genehmigung dieser Richtlinie festgelegt und dokumentiert werden."
        ]
      },
      {
        title: "8. Änderungen",
        paragraphs: [
          "Änderungen dieser Richtlinie werden auf dieser Seite veröffentlicht. Dabei werden das Aktualisierungsdatum und die jeweiligen Änderungen angegeben."
        ]
      }
    ],
    statusTitle: "Dokumentenstatus",
    version: "Vorläufige Version: 31. Dezember 2026.",
    status: "Status: juristische Prüfung und Überprüfung der rechtlichen Kontaktdaten ausstehend.",
    email: "E-Mail:",
    whatsapp: "WhatsApp:",
    footer: "Zurück zu Reserva de Saint-Germain"
  },
  it: {
    language: "ITALIANO",
    back: "← Reserva de Saint-Germain",
    title: "Informativa sul trattamento dei dati personali",
    warningTitle: "BOZZA IN ATTESA DI REVISIONE LEGALE.",
    warning: "Questa informativa non deve essere considerata definitiva fino al completamento delle informazioni mancanti e alla verifica della conformità alla normativa colombiana.",
    sections: [
      {
        title: "1. Titolare del trattamento",
        paragraphs: [
          "Il titolare del trattamento dei dati personali raccolti tramite il sito web di Reserva de Saint-Germain è VINCULA S.A.S., identificata con NIT 902110709, con sede a Bogotá D. C., Colombia.",
          "E-mail: vinculasas@gmail.com\nWhatsApp: +57 312 402 2013",
          "Le richieste vengono gestite attraverso canali virtuali. L'indirizzo legale per le notifiche e gli altri dati identificativi richiesti devono essere verificati prima della pubblicazione definitiva."
        ]
      },
      {
        title: "2. Dati che possiamo raccogliere",
        paragraphs: ["Nel modulo di iscrizione possiamo richiedere:"],
        items: [
          "Nome.",
          "Indirizzo e-mail.",
          "Numero WhatsApp, se la persona decide di fornirlo.",
          "Interessi relativi al progetto.",
          "Data e prova delle autorizzazioni concesse."
        ]
      },
      {
        title: "3. Finalità del trattamento",
        paragraphs: ["I dati potranno essere trattati per:"],
        items: [
          "Gestire le richieste di informazioni su Reserva de Saint-Germain.",
          "Rispondere a domande relative alla disponibilità e alle caratteristiche del progetto.",
          "Rispondere alle richieste di contatto e fissare visite quando richiesto.",
          "Gestire le iscrizioni e conservare la documentazione delle autorizzazioni.",
          "Inviare informazioni commerciali e aggiornamenti esclusivamente in presenza di un'autorizzazione specifica."
        ]
      },
      {
        title: "4. Diritti degli interessati",
        paragraphs: [
          "L'interessato ha il diritto di conoscere, aggiornare e rettificare i propri dati; richiedere la prova dell'autorizzazione; conoscere l'uso dei propri dati; presentare richieste e reclami; chiedere la revoca dell'autorizzazione o la cancellazione dei dati, ove applicabile; e, se del caso, rivolgersi alla Superintendencia de Industria y Comercio dopo aver completato la procedura prevista presso il titolare."
        ]
      },
      {
        title: "5. Canali per richieste e reclami",
        paragraphs: [
          "Le richieste relative ai dati personali possono essere inviate attraverso i seguenti canali:"
        ]
      },
      {
        title: "6. Autorizzazione",
        paragraphs: [
          "La raccolta e il trattamento dei dati personali avverranno previo consenso informato, espresso e verificabile dell'interessato, salvo le eccezioni previste dalla legge. Il consenso a ricevere informazioni commerciali sarà separato e facoltativo."
        ]
      },
      {
        title: "7. Conservazione e sicurezza",
        paragraphs: [
          "VINCULA S.A.S. adotterà misure di sicurezza ragionevoli per proteggere le informazioni da perdita, accesso, uso o divulgazione non autorizzati.",
          "I periodi di conservazione, i criteri di cancellazione e le procedure interne di sicurezza dovranno essere definiti e documentati prima dell'approvazione di questa informativa."
        ]
      },
      {
        title: "8. Modifiche",
        paragraphs: [
          "Qualsiasi modifica a questa informativa sarà pubblicata su questa pagina, indicando la data di aggiornamento e le modifiche apportate."
        ]
      }
    ],
    statusTitle: "Stato del documento",
    version: "Versione preliminare: 31 dicembre 2026.",
    status: "Stato: in attesa di revisione legale e convalida dei dati di contatto legali.",
    email: "E-mail:",
    whatsapp: "WhatsApp:",
    footer: "Torna a Reserva de Saint-Germain"
  }
} satisfies Record<Language, {
  language: string;
  back: string;
  title: string;
  warningTitle: string;
  warning: string;
  sections: {
    title: string;
    paragraphs: string[];
    items?: string[];
  }[];
  statusTitle: string;
  version: string;
  status: string;
  email: string;
  whatsapp: string;
  footer: string;
}>;

const languageOptions: [Language, string][] = [
  ["es", "ESPAÑOL"],
  ["en", "ENGLISH"],
  ["fr", "FRANÇAIS"],
  ["pt", "PORTUGUÊS"],
  ["de", "DEUTSCH"],
  ["it", "ITALIANO"]
];

export default function PoliticaDePrivacidad() {
  const [language, setLanguage] = useState<Language>("es");
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);

  const t = translations[language];

  return (
    <main
      lang={language}
      className="privacy-page w-full bg-[#f5f0e6] px-5 py-12 text-[#302b27] sm:px-8"
    >
      <div className="fixed right-5 top-5 z-[110] flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={() => setLanguageMenuOpen((open) => !open)}
          aria-expanded={languageMenuOpen}
          aria-label="Seleccionar idioma"
          className="flex h-11 w-10 items-center justify-center gap-3 rounded-xl border border-white/50 bg-white/80 px-4 text-[10px] font-semibold tracking-wider text-[#302b27] shadow-xl backdrop-blur-2xl transition hover:bg-white sm:w-auto"
        >
          <span className="flex items-center justify-center sm:hidden">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20" />
              <path d="M12 2a15.3 15.3 0 0 1 0 20" />
              <path d="M12 2a15.3 15.3 0 0 0 0 20" />
            </svg>
          </span>

          <span className="hidden sm:inline">{t.language}</span>
        </button>

        <AnimatePresence>
          {languageMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="flex min-w-[145px] flex-col items-stretch gap-1.5 rounded-2xl border border-white/50 bg-white/80 p-2 shadow-xl backdrop-blur-2xl"
            >
              {languageOptions.map(([code, label]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setLanguage(code);
                    setLanguageMenuOpen(false);
                  }}
                  className={`rounded-xl px-4 py-3 text-left text-[10px] font-semibold transition ${
                    language === code
                      ? "bg-[#d6b66f] text-[#302b27]"
                      : "text-[#302b27] hover:bg-white"
                  }`}
                >
                  {label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <article className="mx-auto mb-8 w-full max-w-3xl rounded-2xl border border-[#d6b66f]/50 bg-white p-6 shadow-sm sm:p-10">
        <Link
          href="/"
          className="text-xs font-semibold uppercase tracking-widest text-[#967443] hover:underline"
        >
          {t.back}
        </Link>

        <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-[#967443]">
          VINCULA S.A.S. · NIT 902110709
        </p>

        <h1 className="mt-3 text-3xl font-semibold leading-tight text-[#302b27]">
          {t.title}
        </h1>

        <div className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          <strong>{t.warningTitle}</strong>{" "}
          {t.warning}
        </div>

        <div className="mt-8 space-y-7 text-sm leading-7 text-[#514a40]">
          {t.sections.map((section, index) => (
            <section key={index}>
              <h2 className="text-lg font-semibold text-[#80602e]">
                {section.title}
              </h2>

              {section.paragraphs.map((paragraph, paragraphIndex) => (
                <p className="mt-2 whitespace-pre-line" key={paragraphIndex}>
                  {paragraph}
                </p>
              ))}

              {section.items && (
                <ul className="mt-2 list-disc space-y-1 pl-6">
                  {section.items.map((item, itemIndex) => (
                    <li key={itemIndex}>{item}</li>
                  ))}
                </ul>
              )}

              {index === 4 && (
                <p className="mt-2">
                  {t.email}{" "}
                  <a
                    className="font-semibold text-[#967443] underline"
                    href="mailto:vinculasas@gmail.com"
                  >
                    vinculasas@gmail.com
                  </a>
                  <br />
                  {t.whatsapp}{" "}
                  <a
                    className="font-semibold text-[#967443] underline"
                    href="https://wa.me/573124022013"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    +57 312 402 2013
                  </a>
                </p>
              )}
            </section>
          ))}

          <section className="border-t border-[#d6b66f]/40 pt-5">
            <h2 className="text-lg font-semibold text-[#80602e]">
              {t.statusTitle}
            </h2>
            <p className="mt-2">{t.version}</p>
            <p>{t.status}</p>
          </section>
        </div>

        <div className="mt-10 border-t border-[#d6b66f]/40 pt-5 text-center">
          <Link
            href="/"
            className="inline-flex rounded-full border border-[#b18a45] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#80602e] transition hover:bg-[#f5f0e6]"
          >
            {t.footer}
          </Link>
        </div>
      </article>
    </main>
  );
}
