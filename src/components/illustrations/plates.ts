import seed from '../../assets/taytu.webp';
import plot from '../../assets/named-plot.jpg';
import vine from '../../assets/taytu-plot.webp';
import harvest from '../../assets/harvest-bower.jpg';
import gift from '../../assets/harvest-basket.webp';
import house from '../../assets/yam-storehouse.webp';
import feast from '../../assets/feast.jpg';

export const plates: Record<string, {src: string; alt: string}> = {
  'seed-yam': { src: seed, alt: 'A whole taytu yam with fine root hairs.' },
  'garden-plot': { src: plot, alt: 'A cleared plot divided into squares by poles, with coral stones along the boundary.' },
  cultivation: { src: vine, alt: 'A vine winds around a stake. Below ground, small yams grow in the soil.' },
  harvest: { src: harvest, alt: 'A heap of harvested yams under a light shelter of leaves and poles.' },
  'gift-transfer': { src: gift, alt: 'A plaited peta basket filled with small yams.' },
  'yam-house': { src: house, alt: 'Stacks of yams visible between the timbers of a raised storehouse.' },
  'consumption-feast': { src: feast, alt: 'An empty basket, pieces of yam on a leaf and one sprouting tuber.' },
};

export const subjectArt: Record<string, string> = {
  taytu: seed, yagogu: seed, taytumwala: seed, baleko: plot, gubwatala: plot,
  tukulumwala: plot, kavatam: vine, sopu: vine, pwakova: vine,
  kousisuwa: harvest, kalimomyo: harvest, urigubu: gift, peta: gift,
  'sister-household': gift, bwayma: house, milamala: feast, sagali: feast,
};
