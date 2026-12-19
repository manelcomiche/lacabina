// Simulator content for occupations without a family of their own (agriculture, armed
// forces, unknown codes): situations that happen in almost any job.

import type { PromptRound, TowerCard } from "./types";

export const GENERAL_TOWER: TowerCard[] = [
  { task: "Resumir un document llarg que t'han passat", lane: "ia", why: "Resumir és una força de la IA. Comprova que les dates i les xifres siguin les del document." },
  { task: "Corregir l'ortografia d'un avís", lane: "ia", why: "Fàcil per a la IA i fàcil de comprovar." },
  { task: "Traduir un missatge senzill", lane: "ia", why: "La IA tradueix bé textos curts. Llegeix-lo abans d'enviar-lo." },
  { task: "Escriure un correu per demanar un canvi d'horari", lane: "junts", why: "La IA fa l'esborrany; el motiu i el to els decideixes tu." },
  { task: "Buscar com es fa un tràmit oficial", lane: "junts", why: "La IA t'orienta, però pot equivocar-se de requisits o terminis: comprova-ho a la web oficial." },
  { task: "Decidir com tractar una persona enfadada", lane: "jo", why: "Escoltar i calmar és criteri i presència." },
  { task: "Comunicar a l'equip que t'has equivocat", lane: "jo", why: "Assumir un error és relació i confiança: no es delega." },
  { task: "Enganxar a la IA dades personals de companys o clients", lane: "jo", why: "Les dades personals no s'enganxen en una eina d'IA: si cal, descriu el cas sense noms." },
];

export const GENERAL_PROMPTS: PromptRound[] = [
  {
    task: "Vols entendre com es demana un permís a la feina.",
    options: [
      { text: "Fes-me el tràmit.", why: "La IA no pot fer el tràmit per tu, i pot inventar-se'n els passos." },
      {
        text: "Explica'm en 5 passos com es demana normalment un permís per assumptes propis i digues-me on he de comprovar què diu el meu conveni. Si no n'estàs segur, digues-ho.",
        best: true,
        why: "Una explicació per orientar-te i la font on comprovar-ho: el conveni és el que mana.",
      },
      { text: "Quins drets tinc a la feina?", why: "Massa ample: la resposta serà genèrica i potser no t'afecta." },
    ],
  },
  {
    task: "Vols escriure a la teva responsable per demanar un dia de festa.",
    options: [
      {
        text: "Escriu un missatge breu i cordial per demanar festa el divendres 18/12 per un assumpte personal. No expliquis el motiu.",
        best: true,
        why: "Dia exacte, to i cap dada personal que no calgui.",
      },
      { text: "Escriu un missatge convincent perquè no em pugui dir que no.", why: "La IA pot exagerar o inventar motius." },
      { text: "Escriu un missatge explicant que tinc una visita al psiquiatre.", why: "Una dada de salut que no cal donar a la IA, ni tampoc a la feina." },
    ],
  },
  {
    task: "Vols resumir un document llarg que t'han enviat.",
    options: [
      { text: "Resumeix-ho.", why: "Funcionarà, però no sabràs què ha deixat fora." },
      {
        text: "Resumeix aquest document en 5 punts, copia les xifres i les dates tal com surten i marca amb [?] el que no estigui clar.",
        best: true,
        why: "Format fix, xifres intactes i els dubtes marcats.",
      },
      { text: "Resumeix-ho i digues-me què he de fer.", why: "Què has de fer ho decideixes tu: la IA no coneix la teva feina." },
    ],
  },
];
