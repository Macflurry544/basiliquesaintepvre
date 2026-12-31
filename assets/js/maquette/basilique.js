/* La maquette entière, en une fois ou par étapes (pour montrer l'avancement) */
import { Modele } from './rendu.js';
import { murs } from './murs.js';
import { dehors } from './dehors.js';
import { ile } from './ile.js';
import { planche } from './ecrits.js';
import { dedans } from './dedans.js';
import { hauteurs } from './hauteurs.js';
export const etapes = [['Les murs et les verrières', murs], ['La flèche et les arcs-boutants', dehors], ['Le parvis', ile], ['Les voûtes et le mobilier', dedans], ['La charpente et les cloches', hauteurs]];
export async function construire(matiere, avance = () => {}) { const mod = new Modele(); if (matiere.uniforms?.ecrits) matiere.uniforms.ecrits.value = planche(); for (let i = 0; i < etapes.length; i++) { avance(i/etapes.length, etapes[i][0]); await new Promise(r => setTimeout(r, 16)); etapes[i][1](mod); } const g = mod.assemble(matiere); g.bilan = mod.bilan; avance(1, ''); return g; }
