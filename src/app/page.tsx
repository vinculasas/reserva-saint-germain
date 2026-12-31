
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { gsap } from "gsap";
import Image from "next/image";
import {
  lotPolygons,
  roadPolygon,
  projectBoundary,
} from "@/data/lot-polygons";

type LotStatus = "Disponible" | "Separado" | "Vendido" | "Por confirmar";
type MapView = "plano1" | "plano2" | "plano3" | "3d";

type Lot = {
  id: number;
  points: string;
  area: number;
  percentage: number;
  net: number;
  status: LotStatus;
  price: number;
  permuta: string;
  observations: string;
  x: number;
  y: number;
};

const fallbackLots: Lot[] = [
  { id: 1, points: "", area: 1615.00, percentage: 4.74, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 2, points: "", area: 1266.30, percentage: 3.72, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 3, points: "", area: 1288.72, percentage: 3.78, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 4, points: "", area: 1289.41, percentage: 3.79, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 5, points: "", area: 1289.44, percentage: 3.79, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 6, points: "", area: 9681.87, percentage: 28.42, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 7, points: "", area: 2444.87, percentage: 7.18, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 8, points: "", area: 1292.37, percentage: 3.79, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 9, points: "", area: 1277.69, percentage: 3.75, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 10, points: "", area: 1329.52, percentage: 3.90, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 11, points: "", area: 1353.50, percentage: 3.97, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 12, points: "", area: 1332.48, percentage: 3.91, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 13, points: "", area: 1251.21, percentage: 3.67, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 14, points: "", area: 1000.39, percentage: 2.94, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 15, points: "", area: 1030.02, percentage: 3.02, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 16, points: "", area: 1494.40, percentage: 4.39, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 17, points: "", area: 1211.99, percentage: 3.56, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
  { id: 18, points: "", area: 1239.14, percentage: 3.64, net: 0, status: "Por confirmar", price: 0,permuta: "Por confirmar", observations: "", x: 0, y: 0 },
];

const GOOGLE_SHEETS_CSV =
  "https://docs.google.com/spreadsheets/d/e/2PACX-1vREBae_zdYEUFOZyOMHV4sfS1UiPMAzUXG4Ke2BtpvGYNNSXmU3-19FOUSfLrnUrw/pub?gid=2136068088&single=true&output=csv";

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && insideQuotes && next === '"') {
      value += '"';
      i++;
    } else if (char === '"') {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !insideQuotes) {
      if (char === "\r" && next === "\n") i++;
      row.push(value);
      if (row.some((cell) => cell.trim() !== "")) rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }

  row.push(value);
  if (row.some((cell) => cell.trim() !== "")) rows.push(row);

  return rows;
}

function parseSheetNumber(value: string): number {
  const normalized = value.replace(/,/g, "").replace(/%/g, "").trim();
  const number = Number(normalized);
  return Number.isFinite(number) ? number : 0;
}



const translations = {
  es: {
    location: "TIBACUY, CUNDINAMARCA, COLOMBIA",
    directions: "Da clic para saber cómo llegar",
    filter: "FILTRO",
    all: "Todos",
    available: "Disponible",
    separated: "Separado",
    sold: "Vendido",
    pending: "Por confirmar",
    contact: "CONTACTAR",
    info: "INFORMACIÓN",
    projectTitle: "Sobre el proyecto",
    projectSummary: "Proyecto residencial de descanso en la región del Sumapaz, Cundinamarca. Cuenta con 18 lotes de más de 1.000 m², concebidos para disfrutar de la naturaleza, la privacidad y el confort, con acceso organizado y áreas comunes.",
    disclaimer: "La información presentada tiene carácter preliminar, referencial y orientativo. Los datos, áreas, valores y condiciones aquí mostrados son tentativos, no definitivos, y están sujetos a verificación y actualización.",
    created: "CREADO POR VINCULA S.A.S.",
    lot: "Lote",
    totalArea: "ÁREA TOTAL",
    netArea: "ÁREA NETA",
    participation: "ESTADO DEL LOTE",
    referenceValue: "VALOR DE REFERENCIA",
    permuta: "PERMUTA",
    observations: "OBSERVACIONES",
    buy: "Comprar",
    exchange: "Permutar",
    photo: "FOTO MODELO",
    close: "Cerrar",
    demonstration: "DATOS DE DEMOSTRACIÓN",
    language: "IDIOMA",
    view1: "PLANO 1 · CURVAS DE NIVEL",
    view2: "PLANO 2 · TOPOGRÁFICO",
    view3: "PLANO 3 · BOCETO CONCEPTUAL",
    view4: "VISTA 3D · PROYECCIÓN",
        newsletterTitle: "Novedades de Reserva de Saint-Germain",
    newsletterDescription: "Recibe información y novedades del proyecto directamente en tu correo.",
    newsletterButton: "SUSCRIBIRME",
    newsletterLater: "Quizás más tarde",
    newsletterFormTitle: "Únete a nuestra comunidad",
    newsletterName: "Nombre completo",
    newsletterEmail: "Correo electrónico",
    newsletterWhatsapp: "WhatsApp (opcional)",
    newsletterInterest: "¿Qué te interesa conocer? (opcional)",
    newsletterInterestPlaceholder: "Selecciona una opción",
    newsletterConsentData: "Autorizo el tratamiento de mis datos personales conforme a la política de privacidad.",
    newsletterConsentCommercial: "Acepto recibir información comercial y novedades del proyecto por correo electrónico. (Opcional)",
    newsletterSubmit: "ENVIAR SUSCRIPCIÓN",
    newsletterClose: "Cerrar",
    newsletterRequired: "Debes autorizar el tratamiento de datos personales.",
    newsletterSuccess: "¡Gracias! Tu suscripción fue registrada.",
    newsletterError: "No fue posible completar la inscripción. Inténtalo nuevamente.",
  },
  en: {
    location: "TIBACUY, CUNDINAMARCA, COLOMBIA",
    directions: "Discover how to get there",
    filter: "FILTER",
    all: "All",
    available: "Available",
    separated: "Reserved",
    sold: "Sold",
    pending: "To be confirmed",
    contact: "CONTACT",
    info: "INFORMATION",
    projectTitle: "About the project",
    projectSummary: "A residential retreat in the Sumapaz region of Cundinamarca, featuring 18 lots of over 1,000 m², designed to enjoy nature, privacy and comfort, with organized access and shared areas.",
    disclaimer: "The information presented is preliminary and for reference only. Data, areas, values and conditions are tentative, not final, and subject to verification and updates.",
    created: "CREATED BY VINCULA S.A.S.",
    lot: "Lot",
    totalArea: "TOTAL AREA",
    netArea: "NET AREA",
    participation: "LOT STATUS",
    referenceValue: "REFERENCE VALUE",
    permuta: "EXCHANGE",
    observations: "NOTES",
    buy: "Purchase",
    exchange: "Exchange",
    photo: "MODEL PHOTO",
    close: "Close",
    demonstration: "DEMONSTRATION DATA",
    language: "LANGUAGE",
    view1: "PLAN 1 · CONTOUR LINES",
    view2: "PLAN 2 · TOPOGRAPHIC",
    view3: "PLAN 3 · CONCEPTUAL SKETCH",
    view4: "3D VIEW · PROJECTION",
        newsletterTitle: "Reserva de Saint-Germain News",
    newsletterDescription: "Receive project information and updates directly by email.",
    newsletterButton: "SUBSCRIBE",
    newsletterLater: "Maybe later",
    newsletterFormTitle: "Join our community",
    newsletterName: "Full name",
    newsletterEmail: "Email address",
    newsletterWhatsapp: "WhatsApp (optional)",
    newsletterInterest: "What would you like to know? (optional)",
    newsletterInterestPlaceholder: "Select an option",
    newsletterConsentData: "I authorize the processing of my personal data in accordance with the privacy policy.",
    newsletterConsentCommercial: "I agree to receive commercial information and project updates by email. (Optional)",
    newsletterSubmit: "SUBMIT SUBSCRIPTION",
    newsletterClose: "Close",
    newsletterRequired: "You must authorize the processing of your personal data.",
    newsletterSuccess: "Thank you! Your subscription has been registered.",
    newsletterError: "We could not complete your registration. Please try again.",
  },
  fr: {
    location: "TIBACUY, CUNDINAMARCA, COLOMBIE",
    directions: "Découvrez comment vous y rendre",
    filter: "FILTRE",
    all: "Tous",
    available: "Disponible",
    separated: "Réservé",
    sold: "Vendu",
    pending: "À confirmer",
    contact: "CONTACTER",
    info: "INFORMATION",
    projectTitle: "À propos du projet",
    projectSummary: "Un projet résidentiel de détente dans la région du Sumapaz, avec 18 terrains de plus de 1 000 m², conçus pour profiter de la nature, de l’intimité et du confort, avec un accès organisé et des espaces communs.",
    disclaimer: "Les informations présentées sont préliminaires et données à titre indicatif. Les données, superficies, valeurs et conditions sont provisoires et soumises à vérification.",
    created: "CRÉÉ PAR VINCULA S.A.S.",
    lot: "Lot",
    totalArea: "SUPERFICIE TOTALE",
    netArea: "SUPERFICIE NETTE",
    participation: "ÉTAT DU LOT",
    referenceValue: "VALEUR INDICATIVE",
    permuta: "ÉCHANGE",
    observations: "OBSERVATIONS",
    buy: "Acheter",
    exchange: "Échanger",
    photo: "PHOTO DU MODÈLE",
    close: "Fermer",
    demonstration: "DONNÉES DE DÉMONSTRATION",
    language: "LANGUE",
    view1: "PLAN 1 · COURBES DE NIVEAU",
    view2: "PLAN 2 · TOPOGRAPHIQUE",
    view3: "PLAN 3 · ESQUISSE CONCEPTUELLE",
    view4: "VUE 3D · PROJECTION",
        newsletterTitle: "Actualités de Reserva de Saint-Germain",
    newsletterDescription: "Recevez directement par e-mail les informations et les nouveautés du projet.",
    newsletterButton: "M'INSCRIRE",
    newsletterLater: "Peut-être plus tard",
    newsletterFormTitle: "Rejoignez notre communauté",
    newsletterName: "Nom complet",
    newsletterEmail: "Adresse e-mail",
    newsletterWhatsapp: "WhatsApp (facultatif)",
    newsletterInterest: "Que souhaitez-vous connaître ? (facultatif)",
    newsletterInterestPlaceholder: "Sélectionnez une option",
    newsletterConsentData: "J'autorise le traitement de mes données personnelles conformément à la politique de confidentialité.",
    newsletterConsentCommercial: "J'accepte de recevoir des informations commerciales et les actualités du projet par e-mail. (Facultatif)",
    newsletterSubmit: "ENVOYER L'INSCRIPTION",
    newsletterClose: "Fermer",
    newsletterRequired: "Vous devez autoriser le traitement de vos données personnelles.",
    newsletterSuccess: "Merci ! Votre inscription a été enregistrée.",
    newsletterError: "Impossible de finaliser l'inscription. Veuillez réessayer.",
  },
  pt: {
    location: "TIBACUY, CUNDINAMARCA, COLÔMBIA",
    directions: "Descubra como chegar",
    filter: "FILTRO",
    all: "Todos",
    available: "Disponível",
    separated: "Reservado",
    sold: "Vendido",
    pending: "A confirmar",
    contact: "CONTATAR",
    info: "INFORMAÇÃO",
    projectTitle: "Sobre o projeto",
    projectSummary: "Um projeto residencial de descanso na região de Sumapaz, com 18 lotes de mais de 1.000 m², concebidos para desfrutar da natureza, privacidade e conforto, com acesso organizado e áreas comuns.",
    disclaimer: "As informações apresentadas são preliminares e apenas referenciais. Os dados, áreas, valores e condições são provisórios e sujeitos a verificação e atualização.",
    created: "CRIADO POR VINCULA S.A.S.",
    lot: "Lote",
    totalArea: "ÁREA TOTAL",
    netArea: "ÁREA LÍQUIDA",
    participation: "ESTADO DO LOTE",
    referenceValue: "VALOR DE REFERÊNCIA",
    permuta: "PERMUTA",
    observations: "OBSERVAÇÕES",
    buy: "Comprar",
    exchange: "Permutar",
    photo: "FOTO DO MODELO",
    close: "Fechar",
    demonstration: "DADOS DE DEMONSTRAÇÃO",
    language: "IDIOMA",
    view1: "PLANTA 1 · CURVAS DE NÍVEL",
    view2: "PLANTA 2 · TOPOGRÁFICA",
    view3: "PLANTA 3 · ESBOÇO CONCEITUAL",
    view4: "VISTA 3D · PROJEÇÃO",
        newsletterTitle: "Novidades da Reserva de Saint-Germain",
    newsletterDescription: "Receba informações e novidades do projeto diretamente no seu e-mail.",
    newsletterButton: "INSCREVER-ME",
    newsletterLater: "Talvez mais tarde",
    newsletterFormTitle: "Faça parte da nossa comunidade",
    newsletterName: "Nome completo",
    newsletterEmail: "E-mail",
    newsletterWhatsapp: "WhatsApp (opcional)",
    newsletterInterest: "O que você gostaria de conhecer? (opcional)",
    newsletterInterestPlaceholder: "Selecione uma opção",
    newsletterConsentData: "Autorizo o tratamento dos meus dados pessoais de acordo com a política de privacidade.",
    newsletterConsentCommercial: "Aceito receber informações comerciais e novidades do projeto por e-mail. (Opcional)",
    newsletterSubmit: "ENVIAR INSCRIÇÃO",
    newsletterClose: "Fechar",
    newsletterRequired: "Você deve autorizar o tratamento dos seus dados pessoais.",
    newsletterSuccess: "Obrigado! Sua inscrição foi registrada.",
    newsletterError: "Não foi possível concluir a inscrição. Tente novamente.",
  },
  de: {
    location: "TIBACUY, CUNDINAMARCA, KOLUMBIEN",
    directions: "Entdecken Sie den Weg dorthin",
    filter: "FILTER",
    all: "Alle",
    available: "Verfügbar",
    separated: "Reserviert",
    sold: "Verkauft",
    pending: "Zu bestätigen",
    contact: "KONTAKT",
    info: "INFORMATION",
    projectTitle: "Über das Projekt",
    projectSummary: "Ein exklusives Wohnprojekt zur Erholung in der Region Sumapaz mit 18 Grundstücken von jeweils über 1.000 m², ideal für Natur, Privatsphäre und Komfort, mit geregeltem Zugang und Gemeinschaftsflächen.",
    disclaimer: "Die dargestellten Informationen sind vorläufig und dienen nur zur Orientierung. Daten, Flächen, Werte und Bedingungen sind unverbindlich und müssen überprüft werden.",
    created: "ERSTELLT VON VINCULA S.A.S.",
    lot: "Grundstück",
    totalArea: "GESAMTFLÄCHE",
    netArea: "NETTOFLÄCHE",
    participation: "GRUNDSTÜCKSSTATUS",
    referenceValue: "RICHTWERT",
    permuta: "TAUSCH",
    observations: "BEMERKUNGEN",
    buy: "Kaufen",
    exchange: "Tauschen",
    photo: "MODELLFOTO",
    close: "Schließen",
    demonstration: "DEMONSTRATIONSDATEN",
    language: "SPRACHE",
    view1: "PLAN 1 · HÖHENLINIEN",
    view2: "PLAN 2 · TOPOGRAFISCH",
    view3: "PLAN 3 · KONZEPTSKIZZE",
    view4: "3D-ANSICHT · PROJEKTION",
        newsletterTitle: "Neuigkeiten von Reserva de Saint-Germain",
    newsletterDescription: "Erhalten Sie Projektinformationen und Neuigkeiten direkt per E-Mail.",
    newsletterButton: "ANMELDEN",
    newsletterLater: "Vielleicht später",
    newsletterFormTitle: "Werden Sie Teil unserer Gemeinschaft",
    newsletterName: "Vollständiger Name",
    newsletterEmail: "E-Mail-Adresse",
    newsletterWhatsapp: "WhatsApp (optional)",
    newsletterInterest: "Was möchten Sie erfahren? (optional)",
    newsletterInterestPlaceholder: "Option auswählen",
    newsletterConsentData: "Ich stimme der Verarbeitung meiner personenbezogenen Daten gemäß der Datenschutzerklärung zu.",
    newsletterConsentCommercial: "Ich möchte kommerzielle Informationen und Projektneuigkeiten per E-Mail erhalten. (Optional)",
    newsletterSubmit: "ANMELDUNG SENDEN",
    newsletterClose: "Schließen",
    newsletterRequired: "Sie müssen der Verarbeitung Ihrer personenbezogenen Daten zustimmen.",
    newsletterSuccess: "Vielen Dank! Ihre Anmeldung wurde registriert.",
    newsletterError: "Die Anmeldung konnte nicht abgeschlossen werden. Bitte versuchen Sie es erneut.",
  },
  it: {
    location: "TIBACUY, CUNDINAMARCA, COLOMBIA",
    directions: "Scopri come arrivare",
    filter: "FILTRO",
    all: "Tutti",
    available: "Disponibile",
    separated: "Riservato",
    sold: "Venduto",
    pending: "Da confermare",
    contact: "CONTATTA",
    info: "INFORMAZIONI",
    projectTitle: "Il progetto",
    projectSummary: "Un progetto residenziale per il relax nella regione del Sumapaz, con 18 lotti di oltre 1.000 m², pensati per vivere la natura, la privacy e il comfort, con accesso organizzato e aree comuni.",
    disclaimer: "Le informazioni presentate sono preliminari e puramente indicative. Dati, superfici, valori e condizioni sono provvisori e soggetti a verifica e aggiornamento.",
    created: "CREATO DA VINCULA S.A.S.",
    lot: "Lotto",
    totalArea: "AREA TOTALE",
    netArea: "AREA NETTA",
    participation: "STATO DEL LOTTO",
    referenceValue: "VALORE INDICATIVO",
    permuta: "PERMUTA",
    observations: "OSSERVAZIONI",
    buy: "Acquista",
    exchange: "Permuta",
    photo: "FOTO MODELLO",
    close: "Chiudi",
    demonstration: "DATI DIMOSTRATIVI",
    language: "LINGUA",
    view1: "PLANIMETRIA 1 · CURVE DI LIVELLO",
    view2: "PLANIMETRIA 2 · TOPOGRAFICA",
    view3: "PLANIMETRIA 3 · SCHIZZO CONCETTUALE",
    view4: "VISTA 3D · PROIEZIONE",
        newsletterTitle: "Novità di Reserva de Saint-Germain",
    newsletterDescription: "Ricevi direttamente via e-mail informazioni e aggiornamenti sul progetto.",
    newsletterButton: "ISCRIVITI",
    newsletterLater: "Forse più tardi",
    newsletterFormTitle: "Entra a far parte della nostra comunità",
    newsletterName: "Nome completo",
    newsletterEmail: "Indirizzo e-mail",
    newsletterWhatsapp: "WhatsApp (facoltativo)",
    newsletterInterest: "Cosa ti interessa conoscere? (facoltativo)",
    newsletterInterestPlaceholder: "Seleziona un'opzione",
    newsletterConsentData: "Autorizzo il trattamento dei miei dati personali secondo l'informativa sulla privacy.",
    newsletterConsentCommercial: "Accetto di ricevere informazioni commerciali e aggiornamenti sul progetto via e-mail. (Facoltativo)",
    newsletterSubmit: "INVIA ISCRIZIONE",
    newsletterClose: "Chiudi",
    newsletterRequired: "Devi autorizzare il trattamento dei tuoi dati personali.",
    newsletterSuccess: "Grazie! La tua iscrizione è stata registrata.",
    newsletterError: "Non è stato possibile completare l'iscrizione. Riprova.",
  },
} as const;
function money(value: number) {
  return value.toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
}

export default function Home() {
  const [intro, setIntro] = useState(true);
  const [activeInfoSection, setActiveInfoSection] = useState<
  "project" | "benefits" | null
>(null);
  const [viewMode, setViewMode] = useState<MapView>("plano1");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const [language, setLanguage] = useState<"es" | "en" | "fr" | "pt" | "de" | "it">("es");
  const t = translations[language];
  const [newsletterInviteVisible, setNewsletterInviteVisible] = useState(false);
  const [newsletterModalOpen, setNewsletterModalOpen] = useState(false);
  const [newsletterName, setNewsletterName] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterWhatsapp, setNewsletterWhatsapp] = useState("");
  const [newsletterInterest, setNewsletterInterest] = useState("");
  const [newsletterConsentData, setNewsletterConsentData] = useState(false);
  const [newsletterConsentCommercial, setNewsletterConsentCommercial] = useState(false);
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterMessage, setNewsletterMessage] = useState("");
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
    useEffect(() => {
    if (intro) return;

    if (sessionStorage.getItem("rsg-newsletter-dismissed") === "true") {
      return;
    }

    const timer = window.setTimeout(() => {
      setNewsletterInviteVisible(true);
    }, 35000);

    return () => window.clearTimeout(timer);
  }, [intro]);

  function dismissNewsletter() {
    sessionStorage.setItem("rsg-newsletter-dismissed", "true");
    setNewsletterInviteVisible(false);
    setNewsletterModalOpen(false);
  }
    async function submitNewsletter(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!newsletterConsentData) {
      setNewsletterMessage(t.newsletterRequired);
      return;
    }

    setNewsletterSubmitting(true);
    setNewsletterMessage("");

    try {
      const response = await fetch("/api/suscripciones", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nombre: newsletterName,
          correo: newsletterEmail,
          whatsapp: newsletterWhatsapp,
          interes: newsletterInterest,
          autorizacion_datos: newsletterConsentData,
          autorizacion_comercial: newsletterConsentCommercial,
          website: "",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || t.newsletterError);
      }

      setNewsletterSuccess(true);
      setNewsletterMessage(t.newsletterSuccess);
      sessionStorage.setItem("rsg-newsletter-dismissed", "true");
      setNewsletterInviteVisible(false);

    } catch {
      setNewsletterMessage(t.newsletterError);
    } finally {
      setNewsletterSubmitting(false);
    }
  }

  const viewConfig: Record<MapView, { background: string; plan: string }> = {
  plano1: {
    background: "/images/fondo1.png",
    plan: "/images/Plano1 Lineas de Curvas.png",
  },
  plano2: {
    background: "/images/fondo2.png",
    plan: "/images/Plano2 topografico.png",
  },
  plano3: {
    background: "/images/fondo3.png",
    plan: "/images/Plano3 Boceto conceptual.png",
  },
  "3d": {
    background: "/images/fondo4.png",
    plan: "/images/Plano4 Representacion arquitectonica.png",
  },
};

const viewLabels: Record<MapView, string> = {
  plano1: t.view1,
  plano2: t.view2,
  plano3: t.view3,
  "3d": t.view4,
};

  const [lots, setLots] = useState<Lot[]>(fallbackLots);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [progress, setProgress] = useState(8);
  const displayedProgress = logoLoaded && mapLoaded ? 100 : progress;
  useEffect(() => {
  const logo = new window.Image();
  const map = new window.Image();

    logo.onload = () => setLogoLoaded(true);
    logo.onerror = () => setLogoLoaded(true);

    map.onload = () => setMapLoaded(true);
    map.onerror = () => setMapLoaded(true);

    logo.src = "/images/logo.png";
    map.src = "/images/masterplan-referencia.png";

    return () => {
      logo.onload = null;
      logo.onerror = null;
      map.onload = null;
      map.onerror = null;
    };
  }, []);
    useEffect(() => {
    const controller = new AbortController();

    async function loadLots() {
      try {
        const response = await fetch(GOOGLE_SHEETS_CSV, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("No se pudo consultar Google Sheets");
        }

        const csvText = await response.text();
        const rows = parseCSV(csvText);

        if (rows.length < 2) {
          throw new Error("La hoja no contiene registros");
        }

        const headers = rows[0].map((header) =>
          header.replace(/^\uFEFF/, "").trim().toUpperCase()
        );

        const requiredHeaders = [
          "LOTE",
          "AREA_M2",
          "PORCENTAJE",
          "AREA_NETA_M2",
          "ESTADO",
          "PRECIO_COP",
        ];

        for (const header of requiredHeaders) {
          if (!headers.includes(header)) {
            throw new Error(`Falta la columna ${header}`);
          }
        }

        const column = (name: string) => headers.indexOf(name);

        const sheetLots = rows.slice(1).map((row) => {
          const get = (name: string) => row[column(name)]?.trim() ?? "";

          const id = Number(get("LOTE"));

          const statusValue = get("ESTADO");
          const validStatuses: LotStatus[] = [
            "Disponible",
            "Separado",
            "Vendido",
            "Por confirmar",
          ];

          const status: LotStatus = validStatuses.includes(
            statusValue as LotStatus
          )
            ? (statusValue as LotStatus)
            : "Por confirmar";

          return {
            id,
            status,
            area: parseSheetNumber(get("AREA_M2")),
            percentage: parseSheetNumber(get("PORCENTAJE")),
            net: parseSheetNumber(get("AREA_NETA_M2")),
            price: parseSheetNumber(get("PRECIO_COP")),
            permuta: get("PERMUTA") || "Por confirmar",
            observations: get("OBSERVACIONES"),
          };
        });

        if (
          sheetLots.length !== fallbackLots.length ||
          sheetLots.some(
            (lot) =>
              !Number.isInteger(lot.id) ||
              !fallbackLots.some((fallback) => fallback.id === lot.id)
          ) ||
          new Set(sheetLots.map((lot) => lot.id)).size !== sheetLots.length
        ) {
          throw new Error("Los registros de lotes no coinciden");
        }

        const updatedLots = fallbackLots.map((fallback) => {
          const sheetLot = sheetLots.find(
            (lot) => lot.id === fallback.id
          );

          return sheetLot
            ? { ...fallback, ...sheetLot }
            : fallback;
        });

        setLots(updatedLots);
        console.log("Datos de lotes actualizados desde Google Sheets");
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(
            "No se pudieron actualizar los lotes. Se mantienen los datos de respaldo.",
            error
          );
        }
      }
    }

    loadLots();

    return () => controller.abort();
  }, []);
  const [selected, setSelected] = useState<Lot | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [lotFilter, setLotFilter] = useState<"Todos" | LotStatus>("Todos");

  const filterOptions: ("Todos" | LotStatus)[] = [
    "Todos",
    "Disponible",
    "Separado",
    "Vendido",
    "Por confirmar",
  ];

  const lotCounts = {
    Todos: lotPolygons.length,
    Disponible: lotPolygons.filter(
      (lot) => lots.find((item) => item.id === lot.id)?.status === "Disponible"
    ).length,
    Separado: lotPolygons.filter(
      (lot) => lots.find((item) => item.id === lot.id)?.status === "Separado"
    ).length,
    Vendido: lotPolygons.filter(
      (lot) => lots.find((item) => item.id === lot.id)?.status === "Vendido"
    ).length,
    "Por confirmar": lots.filter(
      (lot) => lot.status === "Por confirmar"
    ).length,
  };
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [isDragging, setIsDragging] = useState(false);
  const viewportRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<SVGSVGElement>(null);

  const dragRef = useRef<{
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const suppressClickRef = useRef(false);
  const introRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logoLoaded && mapLoaded) return;

    const timer = window.setInterval(() => {
      setProgress((current) => Math.min(current + 1, 90));
    }, 100);

    return () => window.clearInterval(timer);
  }, [logoLoaded, mapLoaded]);

  useEffect(() => {
    if (!logoLoaded || !mapLoaded || !introRef.current) return;

    const timer = window.setTimeout(() => {
      if (!introRef.current) return;

      gsap.to(introRef.current, {
        opacity: 0,
        scale: 1.08,
        duration: 1.15,
        ease: "power3.inOut",
        onComplete: () => setIntro(false),
      });
    }, 1300);

    return () => window.clearTimeout(timer);
  }, [logoLoaded, mapLoaded]);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
  if (event.button !== 0) return;

  dragRef.current = {
    startX: event.clientX,
    startY: event.clientY,
    originX: pan.x,
    originY: pan.y,
    moved: false,
  };
}

function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
  if (!dragRef.current) return;

  const deltaX = event.clientX - dragRef.current.startX;
  const deltaY = event.clientY - dragRef.current.startY;

  if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
    dragRef.current.moved = true;
    setIsDragging(true);
  }

  if (!dragRef.current.moved) return;

  const viewport = viewportRef.current;
  const map = mapRef.current;

  if (!viewport || !map) return;

  const mapBounds = map.getBoundingClientRect();

  const maxX = Math.max(
    0,
    (mapBounds.width - viewport.clientWidth) / 2
  );

  const maxY = Math.max(
    0,
    (mapBounds.height - viewport.clientHeight) / 2
  );

  const nextX = dragRef.current.originX + deltaX;
  const nextY = dragRef.current.originY + deltaY;

  setPan({
    x: Math.max(-maxX, Math.min(maxX, nextX)),
    y: Math.max(-maxY, Math.min(maxY, nextY)),
  });
}

function handlePointerUp() {
  if (!dragRef.current) return;

  const moved = dragRef.current.moved;

  if (moved) {
    suppressClickRef.current = true;

    window.setTimeout(() => {
      suppressClickRef.current = false;
    }, 250);
  }

  dragRef.current = null;
  setIsDragging(false);
}

  function changeView(view: MapView) {
    setViewMode(view);
    setSelected(null);
    setHovered(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setLotFilter("Todos");
    setFilterMenuOpen(false);
    setMobileMenuOpen(false);
  }
  function resetMap() {
    setSelected(null);
    setHovered(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    setLotFilter("Todos");
  }

  function whatsappMessage(action: "comprar" | "permuta") {
    if (!selected) return "#";
    const message = `Hola, deseo solicitar información sobre el lote ${selected.id} de Reserva de Saint-Germain. Me interesa ${action === "comprar" ? "comprarlo" : "conocer opciones de permuta"}. ¿Podrían asesorarme?`;
    return `https://wa.me/573132054175?text=${encodeURIComponent(message)}`;
  }

  const contactUrl =
    "https://wa.me/573132054175?text=" +
    encodeURIComponent("Hola, deseo recibir información sobre Reserva de Saint-Germain.");
  const reportUrl =
    "https://wa.me/573132054175?text=" +
    encodeURIComponent(
      "Hola, deseo reportar un problema en la página web de Reserva de Saint-Germain. Por favor, ayúdenme."
    );
  return (
    <main className="relative h-dvh w-screen overflow-hidden text-[#302b27]">
      <div className="absolute inset-0">
        {(["plano1", "plano2", "plano3", "3d"] as MapView[]).map((view) => (
          <div
            key={view}
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-700 ease-in-out"
            style={{
              backgroundImage: `url("${viewConfig[view].background}")`,
              opacity: viewMode === view ? 1 : 0,
            }}
          />
        ))}
        <div className="absolute inset-0 bg-black/10" />
      </div>
      <div
        ref={viewportRef}
        className={`map-viewport absolute inset-0 flex items-center justify-center overflow-hidden ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ touchAction: "none" }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
      <svg
        ref={mapRef}
        className="h-[52dvh] w-auto max-h-none max-w-none shrink-0 select-none sm:h-dvh sm:w-auto"
        viewBox="0 0 2047 1151"
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label="Plano interactivo de Reserva de Saint-Germain"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          transformOrigin: "center center",
          transition: isDragging ? "none" : "transform 180ms ease-out",
        }}
      >
        <g>
          <motion.image
            key={viewMode}
            href={viewConfig[viewMode].plan}
            x="0"
            y="0"
            width="2047"
            height="1151"
            preserveAspectRatio="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
            onLoad={() => setMapLoaded(true)}
            onError={() => setMapLoaded(true)}
          />

          {viewMode !== "3d" && (
            <>
              <polygon
                points={projectBoundary}
                fill="none"
                stroke="#f4d58b"
                strokeWidth="4"
                strokeDasharray="12 8"
                pointerEvents="none"
              />

              <polygon
                points={roadPolygon}
                fill="#d9b66d"
                fillOpacity="0.12"
                stroke="#f4d58b"
                strokeWidth="3"
                pointerEvents="none"
              />

              {lotPolygons.map((polygon) => {
                const isSelected = selected?.id === polygon.id;
                const isHovered = hovered === polygon.id;

                const lotStatus =
                  lots.find((item) => item.id === polygon.id)?.status ??
                  "Por confirmar";

                const isVisible =
                  lotFilter === "Todos" || lotFilter === lotStatus;

                const statusColor = {
                  Disponible: "#8fbf83",
                  Separado: "#d6b66f",
                  Vendido: "#a4a4a4",
                  "Por confirmar": "#b7a6c9",
                }[lotStatus];

                return (
                  <g key={polygon.id}>
                    <polygon
                      points={polygon.points}
                      fill={isSelected ? "#d6b66f" : statusColor}
                      fillOpacity={
                        !isVisible
                          ? 0.015
                          : isSelected
                            ? 0.55
                            : isHovered
                              ? 0.42
                              : 0.22
                      }
                      stroke={
                        isVisible
                          ? isSelected || isHovered
                            ? "#ffe5a0"
                            : "#f5e5bd"
                          : "transparent"
                      }
                      strokeWidth={isSelected ? 6 : isHovered ? 5 : 2}
                      pointerEvents={isVisible ? "auto" : "none"}
                      filter={
                        isSelected || isHovered ? "url(#glow)" : undefined
                      }
                      className="lot-polygon"
                      onMouseEnter={() => setHovered(polygon.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => {
                        if (suppressClickRef.current) return;

                        const lot = lots.find(
                          (item) => item.id === polygon.id
                        );

                        setSelected(
                          lot ?? {
                            id: polygon.id,
                            points: polygon.points,
                            area: 0,
                            percentage: 0,
                            net: 0,
                            status: "Por confirmar",
                            price: 0,
                            permuta: "Por confirmar",
                            observations: "",
                            x: polygon.labelX,
                            y: polygon.labelY,
                          }
                        );
                      }}
                    />

                    <text
                      opacity={isVisible ? 1 : 0.12}
                      x={polygon.labelX}
                      y={polygon.labelY}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill="#fffdf4"
                      stroke="#344331"
                      strokeWidth="5"
                      paintOrder="stroke"
                      fontSize="30"
                      fontWeight="700"
                      pointerEvents="none"
                    >
                      {polygon.id}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </g>
      </svg>
      </div>
<div className="absolute right-5 top-5 z-40 flex flex-col items-end gap-2">
  <button
    type="button"
    onClick={() => setLanguageMenuOpen((open) => !open)}
    aria-expanded={languageMenuOpen}
    aria-label="Seleccionar idioma"
    className="flex h-11 w-10 sm:w-auto items-center justify-center gap-3 rounded-xl border border-white/50 bg-white/80 px-4 text-[10px] font-semibold tracking-wider text-[#302b27] shadow-xl backdrop-blur-2xl transition hover:bg-white"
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
    <span className="hidden sm:inline">
      {{
        es: "ESPAÑOL",
        en: "ENGLISH",
        fr: "FRANÇAIS",
        pt: "PORTUGUÊS",
        de: "DEUTSCH",
        it: "ITALIANO",
      }[language]}
    </span>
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
        {([
          ["es", "ESPAÑOL"],
          ["en", "ENGLISH"],
          ["fr", "FRANÇAIS"],
          ["pt", "PORTUGUÊS"],
          ["de", "DEUTSCH"],
          ["it", "ITALIANO"],
        ] as const).map(([code, label]) => (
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

      <div className="absolute inset-x-0 top-5 z-20 flex flex-col items-center gap-1 px-4">
        <a
          href="https://www.google.com/maps/search/?api=1&query=Tibacuy%2C+Cundinamarca%2C+Colombia"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Abrir ubicación de Tibacuy en una aplicación de mapas"
          className="location-pill cursor-pointer transition hover:scale-[1.02] hover:shadow-lg"
        >
          <span className="location-dot" />
          {t.location}
        </a>

        <a
          href="https://www.google.com/maps/search/?api=1&query=Tibacuy%2C+Cundinamarca%2C+Colombia"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-white/70 px-3 py-1 text-[10px] font-semibold text-[#59482c] shadow-sm backdrop-blur-lg transition hover:bg-white"
        >
          {t.directions} ↗
        </a>
      </div>

      {viewMode === "3d" && (
        <div className="absolute left-5 top-5 z-20 hidden items-center gap-2 rounded-full border border-white/20 bg-white/75 px-4 py-2 text-xs tracking-[0.18em] text-[#26332e] shadow-lg backdrop-blur-lg sm:flex">
          <span className="h-2 w-2 rounded-full bg-[#d6b46b]" />
          RESERVA DE SAINT-GERMAIN
        </div>
      )}

      <div className="compass absolute left-5 top-5 z-20">
        <span className="compass-north">N</span>
        <span className="compass-arrow">✦</span>
        <span className="compass-south">S</span>
      </div>

      <div className="absolute bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-2xl border border-white/40 bg-white/25 p-2 shadow-xl backdrop-blur-2xl">

        <a
          href={reportUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Reportar un problema"
          title="Reportar un problema"
          className="flex h-10 w-10 items-center justify-center gap-2 rounded-xl border border-[#d6b66f] bg-white/90 text-[#806238] shadow-xl backdrop-blur-xl transition hover:bg-[#fff8e8] sm:h-auto sm:w-auto sm:px-4 sm:py-3"
        >
          <span className="text-lg">!</span>
          <span className="hidden text-[10px] font-bold tracking-wider sm:inline">
            REPORTAR
          </span>
        </a>


        <button
          onClick={() => setZoom((current) => Math.max(0.8, current - 0.2))}
          className="map-control"
          aria-label="Alejar plano"
          title="Alejar"
        >
          −
        </button>

        <span className="min-w-12 text-center text-xs font-semibold text-[#26332e]">
          {Math.round(zoom * 100)}%
        </span>

        <button
          onClick={() => setZoom((current) => Math.min(2.2, current + 0.2))}
          className="map-control"
          aria-label="Acercar plano"
          title="Acercar"
        >
          +
        </button>

        <button
          onClick={() => {
            setPan({ x: 0, y: 0 });
            setZoom(1);
            setSelected(null);
            setHovered(null);
          }}
          className="map-control"
          aria-label="Restablecer plano"
          title="Restablecer"
        >
          ↻
        </button>
      </div>
      <div className="fixed bottom-5 left-3 z-[60] sm:left-5">
        <button
          type="button"
          onClick={() => setInfoOpen(true)}
          className="flex h-10 w-10 items-center justify-center gap-2 rounded-xl border border-[#d6b66f] bg-white/85 text-[#302b27] shadow-xl backdrop-blur-xl transition hover:bg-[#fff8e8] sm:h-11 sm:w-auto sm:px-4"
          aria-label={t.demonstration}
          title={t.demonstration}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#d6b66f] text-xs font-bold">
            i
          </span>
          <span className="hidden sm:inline text-[10px] font-bold tracking-wider">
            {t.demonstration}
          </span>
        </button>
      </div>
      <div className="fixed bottom-[7.5rem] left-3 z-[60] sm:bottom-[8rem] sm:left-5">
        <button
          type="button"
          onClick={() => setNewsletterModalOpen(true)}
          aria-label={t.newsletterButton}
          title={t.newsletterButton}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d6b66f] bg-[#967443] text-white shadow-xl transition hover:bg-[#806238] sm:h-auto sm:w-auto sm:px-4 sm:py-3"
        >
          <span className="hidden text-[10px] font-bold tracking-wider sm:inline">
            {t.newsletterButton}
          </span>
          <span className="text-lg sm:hidden">✉</span>
        </button>
      </div>
      <div className="fixed bottom-[4.25rem] left-3 z-[60] sm:bottom-[4.5rem] sm:left-5">
        <a
          href={contactUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t.contact}
          title={t.contact}
          className="contact-button !flex !h-10 !w-10 !flex-row !items-center !justify-center !gap-0 !rounded-xl !p-0 !whitespace-nowrap ![writing-mode:horizontal-tb] sm:!h-auto sm:!w-auto sm:!gap-2 sm:!px-4 sm:!py-3"
        >
          <span className="text-lg">✆</span>
          <span className="hidden sm:inline">{t.contact}</span>
        </a>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.button
            type="button"
            aria-label="Cerrar ficha del lote"
            className="interface-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={resetMap}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selected && (
          <motion.aside
            initial={{ opacity: 0, x: 70, scale: 0.96 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 70, scale: 0.96 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="lot-panel absolute !bottom-3 !left-3 !right-3 !top-auto z-[50] max-h-[78dvh] w-auto overflow-y-auto overscroll-contain rounded-[26px] border border-white/50 shadow-2xl md:!bottom-auto md:!left-auto md:!right-7 md:!top-5 md:max-h-[calc(100dvh-2.5rem)] md:w-[min(390px,calc(100vw-32px))]"
          >
            <div className="flex items-start justify-between px-5 pt-5">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.22em] text-[#9c7b43]">
                  RESERVA DE SAINT-GERMAIN
                </p>
                <h2 className="mt-1 text-2xl font-semibold text-[#302b27]">
                  {t.lot} #{selected.id} · ({selected.percentage.toFixed(2)}%)
                </h2>
                <p className="mt-1 text-xs text-[#716c60]">Información demostrativa</p>
              </div>
              <button onClick={resetMap} className="close-button" aria-label="Cerrar lote">
                ×
              </button>
            </div>

            <div className="house-preview relative mx-5 mt-4 h-32 overflow-hidden rounded-2xl sm:h-40">
              <Image
                src="/images/foto-referencia.png"
                alt="Fotografía de referencia de vivienda modelo"
                fill
                sizes="(max-width: 640px) 100vw, 390px"
                className="object-cover"
                priority={false}
              />
              <span className="preview-label">{t.photo}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 px-5 pt-4">
  <div className="lot-metric">
    <span>{t.totalArea}</span>
    <strong>
      {selected.area > 0
        ? `${selected.area.toLocaleString("es-CO")} m²`
        : t.pending}
    </strong>
  </div>

  <div className="lot-metric">
    <span>{t.netArea}</span>
    <strong>
      {selected.net > 0
        ? `${selected.net.toLocaleString("es-CO")} m²`
        : t.pending}
    </strong>
  </div>

  <div
    className={`lot-metric status-metric status-${selected.status.toLowerCase().replaceAll(" ", "-")}`}
  >
    <span>{t.participation}</span>
    <strong>
      {selected.status === "Disponible"
        ? t.available
        : selected.status === "Separado"
          ? t.separated
          : selected.status === "Vendido"
            ? t.sold
            : t.pending}
    </strong>
  </div>
</div>

            <div className="flex items-center justify-between px-5 pt-4">
                            <span className="text-xs font-semibold text-[#777064]">
                {t.participation}
              </span>
              <span
                className={`status-chip status-${selected.status.toLowerCase().replaceAll(" ", "-")}`}
              >
                {language === "es"
                  ? selected.status
                  : selected.status === "Disponible"
                    ? t.available
                    : selected.status === "Separado"
                      ? t.separated
                      : selected.status === "Vendido"
                        ? t.sold
                        : t.pending}
              </span>
            </div>

            <div className="px-5 pt-3">
              <p className="text-[10px] tracking-widest text-[#8b806e]">
                VALOR DE REFERENCIA
              </p>
              <p className="mt-1 text-xl font-semibold text-[#4a4034]">
                {selected.price > 0 ? money(selected.price) : "Consultar"}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 px-5 pt-4">
              <div className="lot-metric">
                <span>PERMUTA</span>
                <strong>{selected.permuta || "Por confirmar"}</strong>
              </div>
            </div>

            {selected.observations.trim() !== "" && (
              <div className="px-5 pt-4">
                <p className="text-[10px] tracking-widest text-[#8b806e]">
                  OBSERVACIONES
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#4a4034]">
                  {selected.observations}
                </p>
              </div>
            )}
                        <div className="grid grid-cols-2 gap-2 p-5">
              <a
                href={whatsappMessage("comprar")}
                target="_blank"
                rel="noreferrer"
                className="action-primary"
              >
                Comprar
              </a>

              <a
                href={whatsappMessage("permuta")}
                target="_blank"
                rel="noreferrer"
                className="action-secondary"
              >
                Permutar
              </a>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>


<div className="absolute bottom-5 right-5 z-30 flex flex-col items-end gap-2">

  {/* FILTRO: ESCRITORIO Y MÓVIL */}
  {viewMode !== "3d" && (
    <>
      <button
        type="button"
        onClick={() => setFilterMenuOpen((open) => !open)}
        aria-expanded={filterMenuOpen}
        aria-label="Filtrar lotes"
        title="Filtrar lotes"
        className={`relative flex h-10 w-10 items-center justify-center rounded-xl border shadow-xl backdrop-blur-2xl transition ${
          lotFilter !== "Todos"
            ? "border-[#c39b50] bg-[#ead7ad] text-[#594323]"
            : "border-white/50 bg-white/80 text-[#26332e] hover:bg-white"
        }`}
      >
        <svg
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 5h16l-6.5 7.5v5l-3 1.5v-6.5L4 5z" />
        </svg>

        {lotFilter !== "Todos" && (
          <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#b18435]" />
        )}
      </button>

      <AnimatePresence>
        {filterMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col items-stretch gap-1.5 rounded-2xl border border-white/50 bg-white/85 p-2 shadow-xl backdrop-blur-2xl"
          >
            {filterOptions.map((option) => {
              const labels = {
                Todos: t.all,
                Disponible: t.available,
                Separado: t.separated,
                Vendido: t.sold,
                "Por confirmar": t.pending,
              };

              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setLotFilter(option);
                    setSelected(null);
                    setFilterMenuOpen(false);
                  }}
                  className={`min-w-[145px] rounded-xl px-4 py-3 text-left text-[10px] font-semibold transition ${
                    lotFilter === option
                      ? "bg-[#d6b66f] text-[#302b27]"
                      : "text-[#302b27] hover:bg-white"
                  }`}
                >
                  <span className="flex items-center justify-between gap-4">
                    {labels[option]}
                    <span>{lotCounts[option]}</span>
                  </span>
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )}

  {/* MENÚ DE ESCRITORIO */}
  <div className="hidden sm:flex flex-col items-stretch gap-1.5 rounded-2xl border border-white/50 bg-white/20 p-2 shadow-xl backdrop-blur-2xl">
    {(["plano1", "plano2", "plano3", "3d"] as MapView[]).map((view) => (
      <button
        key={view}
        onClick={() => changeView(view)}
        className={`min-w-0 sm:min-w-[125px] rounded-xl border px-4 py-2.5 text-left text-[10px] font-semibold tracking-wider transition-all duration-300 ${
          viewMode === view
            ? "border-white/70 bg-white/85 text-[#263b35] shadow-md"
            : "border-black/10 bg-white/20 text-[#26332e] hover:bg-white/50"
        }`}
      >
        {viewLabels[view]}
      </button>
    ))}
  </div>


{/* OPCIONES DE PLANOS MÓVIL */}
<AnimatePresence>
  {mobileMenuOpen && (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ duration: 0.2 }}
      className="flex flex-col items-stretch gap-1.5 rounded-2xl border border-white/50 bg-white/85 p-2 shadow-xl backdrop-blur-2xl"
    >
      {(["plano1", "plano2", "plano3", "3d"] as MapView[]).map((view) => (
        <button
          key={view}
          type="button"
          onClick={() => {
            changeView(view);
            setMobileMenuOpen(false);
          }}
          className={`min-w-[145px] rounded-xl border px-4 py-3 text-left text-[10px] font-semibold tracking-wider transition-all ${
            viewMode === view
              ? "border-white bg-white text-[#263b35] shadow-md"
              : "border-black/10 bg-white/40 text-[#26332e]"
          }`}
        >
          {viewLabels[view]}
        </button>
      ))}
    </motion.div>
  )}
</AnimatePresence>


  {/* BOTÓN DE PLANOS MÓVIL */}
  <button
    type="button"
    onClick={() => setMobileMenuOpen((open) => !open)}
    className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/60 bg-white/80 text-[#26332e] shadow-xl backdrop-blur-2xl transition hover:bg-white sm:hidden"
    aria-expanded={mobileMenuOpen}
    aria-label="Abrir o cerrar menú de planos"
    title="Planos"
  >
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" />
      <path d="M9 3v15M15 6v15" />
    </svg>
  </button>

</div>


      <AnimatePresence>
        {infoOpen && (
          <>
            <motion.button
              type="button"
              aria-label={t.close}
              className="interface-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setInfoOpen(false)}
            />

            <motion.div
              className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
            >
              <section
                className="interface-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="demo-modal-title"
              >
                <div className="flex items-center justify-between gap-4">

                  <button
                    type="button"
                    onClick={() => setInfoOpen(false)}
                    className="interface-modal-close"
                    aria-label={t.close}
                  >
                    ×
                  </button>
                </div>

                <div className="mt-4 flex justify-center">
                  <Image
                    src="/images/logo.png"
                    alt="Reserva de Saint-Germain"
                    width={220}
                    height={120}
                    className="h-auto max-h-20 w-auto object-contain"
                  />
                </div>
                  <h2
                    id="demo-modal-title"
                    className="text-center text-lg font-bold tracking-wide"
                  >
                    Reserva de Saint-Germain
                  </h2>
                <div className="my-5 h-px bg-[#d6b66f]/50" />
                  <div className="mt-5 rounded-2xl border border-[#d6b66f]/40 bg-gradient-to-br from-[#fffdf7] to-[#f5ecd9] p-4">

                    <button
                      type="button"
                      onClick={() =>
                        setActiveInfoSection((current) =>
                          current === "project" ? null : "project"
                        )
                      }
                      aria-expanded={activeInfoSection === "project"}
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#80602e]">
                        Sobre el proyecto
                      </h3>

                      <motion.span
                        animate={{ rotate: activeInfoSection === "project" ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-[#80602e]"
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {activeInfoSection === "project" && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="pt-3 text-sm leading-6 text-[#5b554b]">
                            {t.projectSummary}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>

                  {/* BENEFICIOS INCLUIDOS */}
                  <div className="mt-3 rounded-2xl border border-[#d6b66f]/40 bg-gradient-to-br from-[#fffdf7] to-[#f5ecd9] p-4">

                    <button
                      type="button"
                      onClick={() =>
                        setActiveInfoSection((current) =>
                          current === "benefits" ? null : "benefits"
                        )
                      }
                      aria-expanded={activeInfoSection === "benefits"}
                      className="flex w-full items-center justify-between gap-3 text-left"
                    >
                      <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#80602e]">
                        Beneficios incluidos en tu inversión
                      </h3>

                      <motion.span
                        animate={{ rotate: activeInfoSection === "benefits" ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="shrink-0 text-[#80602e]"
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {activeInfoSection === "benefits" && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <ul className="space-y-3 pt-4 text-sm leading-6 text-[#5b554b]">

                            <li className="flex gap-2">
                              <span className="text-[#b18a45]">✦</span>
                              Portería y zona de vigilancia.
                            </li>

                            <li className="flex gap-2">
                              <span className="text-[#b18a45]">✦</span>
                              Carreteras internas para acceso vehicular a los lotes contemplados.
                            </li>

                            <li className="flex gap-2">
                              <span className="text-[#b18a45]">✦</span>
                              Acceso y servidumbre al acueducto y alcantarillado municipal.
                            </li>

                            <li className="flex gap-2">
                              <span className="text-[#b18a45]">✦</span>
                              Documentación legal, entrega de escrituras públicas y documentación de pertenencia.
                            </li>

                            <li className="flex gap-2">
                              <span className="text-[#b18a45]">✦</span>
                              Estudios de suelo para construcción y levantamiento de suelos.
                            </li>

                            <li className="flex gap-2">
                              <span className="text-[#b18a45]">✦</span>
                              Asesoría arquitectónica para desarrollar tu proyecto inmobiliario personal.
                            </li>

                            <li className="flex gap-2">
                              <span className="text-[#b18a45]">✦</span>
                              Vinculación y participación en la Junta de Vivienda del proyecto.
                            </li>

                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>



                  <div className="mt-7 border-t border-[#d6b66f]/40 pt-5">
                    <h3 className="mb-4 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-[#80602e]">
                      Entidades vinculadas al proyecto
                    </h3>

                    <div className="grid grid-cols-2 items-center gap-4">

                      {/* VÍNCULA S.A.S. */}
                      <a
                        href="https://www.instagram.com/sr_incgroup/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Visitar Instagram de SR & INC"
                        className="flex h-24 items-center justify-center rounded-xl border border-[#d6b66f]/30 bg-white p-3 transition duration-300 hover:scale-[1.04] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d6b66f]"
                      >
                        <Image
                          src="/brand/vincula.png"
                          alt="VÍNCULA S.A.S."
                          width={180}
                          height={70}
                          className="max-h-16 w-auto object-contain"
                        />
                      </a>

                      {/* SR & INC */}
                      <a
                        href="https://www.instagram.com/sr_incgroup/"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Visitar Instagram de SR & INC"
                        className="flex h-24 items-center justify-center rounded-xl border border-[#d6b66f]/30 bg-white p-3 transition duration-300 hover:scale-[1.04] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#d6b66f]"
                      >
                        <Image
                          src="/brand/sr-inc.png"
                          alt="SR & INC"
                          width={160}
                          height={85}
                          className="max-h-16 w-auto object-contain"
                        />
                      </a>

                    </div>
                  </div>

                  <aside className="mt-4 flex gap-3 rounded-xl border-l-[3px] border-[#d6b66f] bg-[#f8f3e8] px-4 py-3">
                    <span className="mt-0.5 shrink-0 text-[#967443]" aria-hidden="true">
                      ℹ
                    </span>
                    <p className="text-xs italic leading-6 text-[#5b554b]">
                      {t.disclaimer}
                    </p>
                  </aside>

              </section>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {intro && (
        <div ref={introRef} className="intro-screen fixed inset-0 z-[100] flex items-center justify-center">
          <div className="intro-glow" />
          <div className="relative flex flex-col items-center">
            <motion.img
              src="/images/logo.png"
              alt="Reserva de Saint-Germain"
              onLoad={() => setLogoLoaded(true)}
              onError={() => setLogoLoaded(true)}
              initial={{ opacity: 0, scale: 0.82, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
              className="h-44 w-44 rounded-full object-contain sm:h-56 sm:w-56"
            />
            <p className="mt-7 text-[10px] font-semibold tracking-[0.35em] text-[#6b5633]">
              RESERVA DE SAINT-GERMAIN
            </p>
            <div className="mt-5 w-56 sm:w-72">
              <div className="h-[3px] w-full overflow-hidden rounded-full bg-[#b99a5b]/25">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-[#9c793e] via-[#d6b66f] to-[#8b6c36]"
                  initial={{ width: "8%" }}
                  animate={{ width: `${displayedProgress}%` }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                />
              </div>

              <div className="mt-2 flex items-center justify-between">
                <span className="text-[9px] tracking-[0.16em] text-[#806b49]">
                  {displayedProgress === 100 ? "EXPERIENCIA LISTA" : "CARGANDO EXPERIENCIA"}
                </span>
                <span className="text-[10px] font-semibold tabular-nums text-[#6b5633]">
                  {displayedProgress}%
                </span>
              </div>
            </div>
            <p className="mt-3 text-[8px] font-medium tracking-[0.24em] text-[#806b49]/35">
              CARGANDO EXPERIENCIA...
            </p>
          </div>
        </div>
      )}
            {/* INVITACIÓN AL NEWSLETTER */}
      <AnimatePresence>
        {newsletterInviteVisible && !intro && !newsletterModalOpen && (
          <motion.aside
            initial={{ opacity: 0, y: 25, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            className="fixed bottom-5 left-4 right-4 z-[80] mx-auto max-w-sm rounded-2xl border border-[#d6b66f]/60 bg-[#fffdf7]/95 p-4 shadow-2xl backdrop-blur-xl sm:bottom-6 sm:left-auto sm:right-6"
          >
            <button
              type="button"
              onClick={dismissNewsletter}
              aria-label={t.newsletterClose}
              className="absolute right-3 top-2 text-lg text-[#806b49] hover:text-[#302b27]"
            >
              ×
            </button>

            <p className="pr-5 text-sm font-semibold text-[#6b5633]">
              {t.newsletterTitle}
            </p>

            <p className="mt-1 text-xs leading-5 text-[#5b554b]">
              {t.newsletterDescription}
            </p>

            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setNewsletterModalOpen(true)}
                className="rounded-lg bg-[#967443] px-4 py-2 text-xs font-semibold tracking-wide text-white transition hover:bg-[#806238]"
              >
                {t.newsletterButton}
              </button>

              <button
                type="button"
                onClick={dismissNewsletter}
                className="px-2 py-2 text-xs text-[#806b49] transition hover:text-[#302b27]"
              >
                {t.newsletterLater}
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
            {/* MODAL DE SUSCRIPCIÓN */}
      <AnimatePresence>
        {newsletterModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setNewsletterModalOpen(false);
              }
            }}
          >
            <motion.section
              initial={{ opacity: 0, y: 25, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              role="dialog"
              aria-modal="true"
              aria-labelledby="newsletter-heading"
              className="relative my-auto max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#d6b66f]/50 bg-[#fffdf7] p-5 shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={() => setNewsletterModalOpen(false)}
                aria-label={t.newsletterClose}
                className="absolute right-4 top-3 text-2xl text-[#806b49] hover:text-[#302b27]"
              >
                ×
              </button>

              <div className="mb-5 pr-7">
                <p className="text-[10px] font-semibold tracking-[0.22em] text-[#967443]">
                  RESERVA DE SAINT-GERMAIN
                </p>
                <h2
                  id="newsletter-heading"
                  className="mt-2 text-xl font-semibold text-[#302b27]"
                >
                  {t.newsletterFormTitle}
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#6b6256]">
                  {t.newsletterDescription}
                </p>
              </div>

              {newsletterSuccess ? (
                <div className="rounded-xl border border-[#268344]/30 bg-[#268344]/10 p-5 text-center">
                  <p className="text-lg font-semibold text-[#28643b]">
                    {newsletterMessage}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setNewsletterModalOpen(false);
                      setNewsletterSuccess(false);
                    }}
                    className="mt-4 rounded-lg bg-[#967443] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#806238]"
                  >
                    {t.newsletterClose}
                  </button>
                </div>
              ) : (
                <form onSubmit={submitNewsletter} className="space-y-4">
                  <div>
                    <label
                      htmlFor="newsletter-name"
                      className="mb-1.5 block text-xs font-semibold text-[#5b554b]"
                    >
                      {t.newsletterName}
                    </label>
                    <input
                      id="newsletter-name"
                      name="nombre"
                      type="text"
                      autoComplete="name"
                      required
                      maxLength={100}
                      value={newsletterName}
                      onChange={(event) => setNewsletterName(event.target.value)}
                      className="w-full rounded-lg border border-[#d6c9ad] bg-white px-3 py-2.5 text-sm text-[#302b27] outline-none focus:border-[#967443] focus:ring-2 focus:ring-[#d6b66f]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="newsletter-email"
                      className="mb-1.5 block text-xs font-semibold text-[#5b554b]"
                    >
                      {t.newsletterEmail}
                    </label>
                    <input
                      id="newsletter-email"
                      name="correo"
                      type="email"
                      autoComplete="email"
                      required
                      maxLength={254}
                      value={newsletterEmail}
                      onChange={(event) => setNewsletterEmail(event.target.value)}
                      className="w-full rounded-lg border border-[#d6c9ad] bg-white px-3 py-2.5 text-sm text-[#302b27] outline-none focus:border-[#967443] focus:ring-2 focus:ring-[#d6b66f]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="newsletter-whatsapp"
                      className="mb-1.5 block text-xs font-semibold text-[#5b554b]"
                    >
                      {t.newsletterWhatsapp}
                    </label>
                    <input
                      id="newsletter-whatsapp"
                      name="whatsapp"
                      type="tel"
                      autoComplete="tel"
                      maxLength={30}
                      value={newsletterWhatsapp}
                      onChange={(event) => setNewsletterWhatsapp(event.target.value)}
                      className="w-full rounded-lg border border-[#d6c9ad] bg-white px-3 py-2.5 text-sm text-[#302b27] outline-none focus:border-[#967443] focus:ring-2 focus:ring-[#d6b66f]/25"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="newsletter-interest"
                      className="mb-1.5 block text-xs font-semibold text-[#5b554b]"
                    >
                      {t.newsletterInterest}
                    </label>
                    <select
                      id="newsletter-interest"
                      name="interes"
                      value={newsletterInterest}
                      onChange={(event) => setNewsletterInterest(event.target.value)}
                      className="w-full rounded-lg border border-[#d6c9ad] bg-white px-3 py-2.5 text-sm text-[#302b27] outline-none focus:border-[#967443] focus:ring-2 focus:ring-[#d6b66f]/25"
                    >
                      <option value="">{t.newsletterInterestPlaceholder}</option>
                      <option value="Información general">Información general</option>
                      <option value="Disponibilidad de lotes">Disponibilidad de lotes</option>
                      <option value="Precios y formas de pago">Precios y formas de pago</option>
                      <option value="Visitar el proyecto">Visitar el proyecto</option>
                    </select>
                  </div>

                  <div className="space-y-3 rounded-xl bg-[#f8f3e8] p-3">
                    <label className="flex items-start gap-2.5 text-xs leading-5 text-[#5b554b]">
                      <input
                        type="checkbox"
                        required
                        checked={newsletterConsentData}
                        onChange={(event) => setNewsletterConsentData(event.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#967443]"
                      />
                      <span>
                        {t.newsletterConsentData}{" "}
                        <a
                          href="/politica-de-privacidad"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[#806238] underline"
                        >
                          {language === "es" ? "Leer política de privacidad" : "Privacy policy"}
                        </a>
                      </span>
                    </label>

                    <label className="flex items-start gap-2.5 text-xs leading-5 text-[#5b554b]">
                      <input
                        type="checkbox"
                        checked={newsletterConsentCommercial}
                        onChange={(event) => setNewsletterConsentCommercial(event.target.checked)}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#967443]"
                      />
                      <span>{t.newsletterConsentCommercial}</span>
                    </label>
                  </div>

                  {newsletterMessage && (
                    <p role="alert" className="rounded-lg bg-[#f8f3e8] p-3 text-xs text-[#806238]">
                      {newsletterMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={newsletterSubmitting}
                    className="w-full rounded-lg bg-[#967443] px-5 py-3 text-xs font-semibold tracking-[0.12em] text-white transition hover:bg-[#806238] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {newsletterSubmitting ? "..." : t.newsletterSubmit}
                  </button>
                </form>
              )}
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
