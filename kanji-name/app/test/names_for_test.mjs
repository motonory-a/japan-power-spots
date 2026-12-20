// テストに使う名前(英字)。辞書にある名前と、辞書に無い名前(綴りから推しはかる名前)をまぜて 160 件。
export const IN_DICT = `Michael Emily Sophia James Olivia Liam Charlotte Peter Kate Jack Hannah Ethan Zoe Victoria Noah Mia Lucas Amelia William
Isabella Benjamin Grace Daniel Chloe Elizabeth Ryan Sarah Kevin Luna David Ella Max Alexander Aaron Mary George Lily Ruby Jordan Taylor
Harper Matthew Christopher Jennifer Jessica Anthony Thomas Joseph Samuel Henry Oliver Charlie Amy Laura Rachel Nicole Sebastian Gabriel
Mohammed Fatima Priya Arjun Wolfgang Ingrid Pierre Camille Javier Valentina Dmitri Anastasia Yusuf Aisha Mei Lin Kai`.split(/\s+/);
export const NOT_IN_DICT = `Brennan Kaylee Hayden Mackenzie Bradley Kelsey Tristan Garrett Shane Jude Rowan Quentin Xavier Brooklyn Everly Declan Callum
Imogen Ronan Keira Bodhi Maeve Cillian Siobhan Niamh Oisin Fergus Hamish Isla Ailsa Lachlan Tamsin Jolene Marisol Ximena Santiago
Thiago Bruno Leandro Rodrigo Ignacio Beatriz Lucila Agustina Joaquin Gonzalo Benoit Margaux Clement Gaspard Apolline Heloise Mathis
Lennart Mattis Henrik Frederik Annika Liesel Gudrun Siegfried Kwame Amara Chidi Zainab Tunde Nkechi Ravi Deepika Sanjay Ananya Farhan
Leilani Kalani Makoa Tavita Moana Bartholomew Supercalifragilistic Kenta Haruka Sakura Yuki`.split(/\s+/);
export const ALL = [...new Set([...IN_DICT, ...NOT_IN_DICT])];
