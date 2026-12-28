// Suite du contenu : nouveaux sorts, unions, rituels, reliques, monstres, événements, heures du jour.
Object.assign(SORTS,{
  chapeau:{n:'Chapeau boomerang',d:'Ton chapeau de rechange part, fauche tout, et revient.',b:{d:15,cd:2.1,n:1,z:1,v:17,k:2.2},up:{d:4.5,n:1,z:.13,cd:.07},pa:'vent',ev:'Haut-de-forme',evd:'Au bout de sa course, le chapeau tournoie et aspire les monstres',c:'#9a86e0'},
  bulles:{n:'Bulles de savon',d:'Elles emprisonnent un monstre, le soulèvent, puis éclatent.',b:{d:26,cd:2.0,n:2,z:1,t:1.5,k:1},up:{d:7.5,n:1,z:.13,t:.2,cd:.07},pa:'source',ev:'Grand bain',evd:'Chaque bulle qui éclate en libère deux petites',c:'#8fe4ff'},
  chaines:{n:'Chaînes d’âme',d:'Des chaînes accrochent les monstres proches et les vident.',b:{d:6,cd:.28,n:2,z:1,k:0},up:{d:1.8,n:1,z:.13},pa:'sang',ev:'Danse macabre',evd:'Les victimes ralentissent, et leur mort éclate en chaîne',c:'#ff5a9a'},
  golem:{n:'Golem de citrouille',d:'Un grand gaillard de ronces qui cogne à ta place.',b:{d:30,cd:1.15,n:1,z:1,k:5},up:{d:9,z:.13,cd:.07},pa:'marteau',ev:'Roi des courges',evd:'Un second golem se lève, et leurs coups fissurent le sol',c:'#ff9a3a'}
});
// Unions : deux sorts au niveau 4 en font naître un troisième, sans prendre de place
const NIVU = 4, UNIONS = {
  astre:{n:'Étoile noire',d:'Un soleil mort aspire la foule, puis explose.',de:['boule','vortex'],cd:7,c:'#ff9a3a'},
  orage:{n:'Orage de cristal',d:'Trois cristaux se plantent et s’échangent la foudre.',de:['foudre','eclat'],cd:6,c:'#9fdcff'},
  faucheuse:{n:'Faucheuse d’hiver',d:'Une roue de glace part en spirale et gèle tout.',de:['givre','faux'],cd:4.5,c:'#c8f4ff'},
  grandduc:{n:'Grand-duc',d:'Un hibou géant traverse la mêlée et balaie tout.',de:['plumes','nuee'],cd:5,c:'#b8c8ff'},
  volcan:{n:'Volcan de poche',d:'Le sol se fend et crache des bombes de lave.',de:['brasier','chaudron'],cd:8,c:'#ff6a2a'},
  jardin:{n:'Jardin carnivore',d:'Des plantes poussent et gobent ce qui passe.',de:['ronces','acide'],cd:7,c:'#8fd04a'}
};
const unionDe = (a,b) => Object.keys(UNIONS).find(k => UNIONS[k].de.includes(a) && UNIONS[k].de.includes(b)), unionsAvec = a => Object.keys(UNIONS).filter(k => UNIONS[k].de.includes(a));
// Rituels : ce que déclenche la jauge pleine
const RITUELS = {
  frenesie:{n:'Frénésie',d:'8 secondes de folie : plus fort, plus vite, tout le butin vient à toi.',c:'#ffd24a',ic:'tambour'},
  comete:{n:'Comète',d:'Un rocher du ciel écrase la plus grosse foule.',c:'#ff8a3a',ic:'comete'},
  eclipse:{n:'Éclipse',d:'La lumière s’éteint, tout est aspiré puis déchiré.',c:'#b06bff',ic:'eclipse'},
  parlement:{n:'Parlement',d:'Tous les hiboux de la vallée attaquent pendant 7 secondes.',c:'#b8c8ff',ic:'parlement'}
};
Object.assign(RELIQUES,{
  pelote:{n:'Pelote de réjection',r:0,d:'+6 % d’Esquive',s:{esquive:.06}}, plumage:{n:'Aile empaillée',r:1,d:'+1 Envolée en réserve'}, ombrelle:{n:'Ombrelle percée',r:1,d:'Les projectiles ennemis sont 25 % plus lents'}, eperon:{n:'Ergot de fer',r:1,d:'L’Envolée frappe trois fois plus fort et explose à l’arrivée'},
  guillotine:{n:'Petite guillotine',r:2,d:'Achève les monstres sous 12 % de PV'}, bougies:{n:'Cercle de bougies',r:2,d:'Un rituel lancé garde 30 % de sa charge'}, sculpture:{n:'Citrouille sculptée',r:2,d:'+35 % de Dégâts des unions, des chouettes et du golem'}, sixdoigts:{n:'Gant à six doigts',r:3,d:'Un choix de plus à chaque niveau'}
});
RELIQUES.tambour.d = 'Le rituel se charge deux fois plus vite';
Object.assign(BETES,{
  rebouteuse:{n:'Rebouteuse',pv:30,d:6,v:3.2,r:.45,x:4,h:2.3,c:'soin',niv:0,t:'Elle recoud les monstres. Vise-la en premier.'}, artificier:{n:'Artificier',pv:20,d:16,v:5,r:.5,x:3,h:2.2,c:'meche',niv:0,t:'Il a hâte de te montrer le bouquet final.'}, fossoyeur:{n:'Fossoyeur',pv:48,d:14,v:3.4,r:.6,x:4,h:1.9,c:'fouit',niv:0,t:'Il creuse d’abord, il discute ensuite.'}, corbeau:{n:'Corbeau de malheur',pv:7,d:6,v:11,r:.4,x:1,h:1.4,f:.6,c:'volee',niv:0,t:'Ils passent toujours en bande, et toujours par toi.'},
  sporeux:{n:'Sporeux',pv:40,d:11,v:3,r:.6,x:3,h:1.8,c:'spore',niv:1,t:'Ne le tue pas de trop près. Ne le respire pas non plus.'}, tambour:{n:'Tambour-major',pv:70,d:9,v:3.4,r:.5,x:5,h:2.7,c:'cadence',niv:2,t:'Quand il joue, les autres courent.'},
  jars:{n:'Le Roi des oies',pv:1200,d:20,v:4.4,r:1.3,x:70,h:3.4,mini:1,c:'cri',s:1.45,niv:0,t:'Il a pris la couronne dans la mare. Personne n’a osé la reprendre.'}, phare:{n:'Le Phare noyé',pv:2000,d:22,v:2.4,r:1.4,x:80,h:4.7,mini:1,c:'faisceau',s:1.35,niv:1,t:'Il guidait les bateaux. Il les attire, maintenant.'}, veneur:{n:'Le Grand Veneur',pv:3200,d:26,v:5.2,r:1.3,x:90,h:3.4,mini:1,c:'chasse',s:1.35,niv:2,t:'La chasse n’a jamais fermé. Le gibier, c’est toi.'}
});
Object.assign(AFFIXES,{ foudroyant:{n:'foudroyant',c:[.7,1.1,1.6],pv:4.5,v:1.1,d:1.1}, protecteur:{n:'protecteur',c:[1.5,1.25,.6],pv:6,v:.9,d:1} });
NIVEAUX[0].minis.push([320,'jars']); NIVEAUX[1].minis.push([310,'phare']); NIVEAUX[2].minis.push([300,'veneur']);
NIVEAUX[0].vagues.push([2.1,'rebouteuse',.7],[3.0,'artificier',1.1],[3.4,'fossoyeur',1.1]); NIVEAUX[1].vagues.push([1.3,'sporeux',1.7],[2.4,'rebouteuse',.7],[3.4,'artificier',.9]); NIVEAUX[2].vagues.push([1.2,'tambour',.7],[2.0,'fossoyeur',1.2],[2.8,'rebouteuse',.6],[3.2,'artificier',1]);
const NQ = [['Courant d’air','Envole-toi 60 fois','envolees',60,'sort:chapeau'],['Bulle de savon','Active 12 autels','autels',12,'sort:bulles'],['Sang froid','Abats 15 élites','elites',15,'sort:chaines'],['Potager','Élimine 3 000 monstres','tues',3000,'sort:golem'],['Alchimiste','Réussis une union','unions',1,'relique:sculpture'],['Grand mélange','Réussis 6 unions','unions',6,'relique:sixdoigts'],['Astronome','Termine 3 événements','evts',3,'rituel:comete'],['Nuit noire','Déclenche 6 rituels','frenesies',6,'rituel:eclipse'],['Assemblée','Termine 10 événements','evts',10,'rituel:parlement'],['Chasseur de primes','Touche 3 primes','primes',3,'relique:guillotine'],['Aile brisée','Envole-toi 300 fois','envolees',300,'relique:eperon']];
QUETES.push(...NQ); for (const q of NQ) VERROUS[q[4]] = q;
// Événements : [nom, consigne, durée, couleur]
const EVTS = { lune:['Lune de sang','Ils sont deux fois plus nombreux, l’expérience est doublée',28,'#ff5a5a'], meteores:['Pluie d’étoiles mortes','Évite les cercles, attire les monstres dessous',20,'#e08bff'], cercle:['Cercle rituel','Abats 25 monstres à l’intérieur du cercle',45,'#ff7a6a'], prime:['Prime','Une tête mise à prix rôde. Rapporte-la',50,'#ffd24a'], manege:['Pluie d’or','Ramasse tout ce qui tombe du ciel',16,'#ffc84a'] };
// Heures du jour. m : ambiance [soleil, ciel, sol, brume, brume côté soleil, zénith], le reste suit le niveau. met : temps qu'il fait
const HEURES = [
  [{n:'Fin d’après-midi'},{n:'Petit matin',a:[[1.02,.80,.72],[.50,.52,.70],[.30,.29,.33],[.66,.62,.68],[1.0,.74,.62],[.42,.48,.64]],f:[14,96],pA:[.33,.44,.31]},{n:'Nuit claire',nuit:1,a:[[.46,.58,.92],[.34,.42,.72],[.20,.22,.34],[.20,.27,.44],[.44,.52,.74],[.08,.12,.26]],f:[16,104],pA:[.28,.42,.34]},{n:'Averse',met:'pluie',a:[[.66,.70,.72],[.46,.53,.66],[.26,.28,.32],[.42,.48,.54],[.62,.64,.62],[.28,.33,.40]],f:[12,88],pA:[.27,.42,.28],pE:[.36,.34,.34]}],
  [{n:'Brume du soir'},{n:'Nuit des lucioles',nuit:1,a:[[.42,.66,.80],[.30,.46,.62],[.17,.23,.30],[.16,.28,.34],[.36,.58,.62],[.06,.13,.20]],f:[12,80]},{n:'Orage',met:'pluie',a:[[.58,.68,.66],[.36,.48,.56],[.20,.25,.28],[.28,.37,.40],[.50,.58,.54],[.15,.22,.27]],f:[10,76]}],
  [{n:'Soleil d’hiver'},{n:'Nuit polaire',nuit:1,a:[[.48,.62,1.0],[.38,.48,.84],[.24,.28,.44],[.24,.34,.56],[.46,.60,.86],[.08,.14,.32]],f:[18,112],pA:[.62,.72,.90]},{n:'Crépuscule rouge',a:[[1.10,.62,.46],[.46,.42,.66],[.32,.28,.38],[.56,.44,.52],[1.05,.56,.42],[.30,.22,.42]],f:[18,112]}]
];
let HEURE = HEURES[0][0]; const choisitHeure = (n,i) => HEURE = HEURES[n][i ?? (Math.random()*HEURES[n].length|0)];
