# How the "What's nearby" signs are ranked

Researched on 22 December 2026. The signs live in `src/lib/data/defaults.ts` (`highlights`) and can be edited in
Admin → Съдържание.

**Rule.** Sights and museums come first, ordered by how many of the 17 guides below list them. The Sea Garden is
always first (it also leads the count). Ties: more Google reviews first (counts as published by Wanderlog, December
2026), then places without a count, nearest first. Restaurants, malls and transport are not sights, so they follow.

**Limits of the count.** The guide sites could not be opened from the build environment, so each guide was read
through a web search restricted to its own domain. Long lists may have been cut off, which makes every number a
minimum. A guide's general mention of "the Regional Historical Museum" is not counted for its four separate museums.

## Guides

| | Guide | |
|---|---|---|
| A | Culture Trip | <https://theculturetrip.com/europe/bulgaria/burgas/articles/20-must-see-attractions-in-burgas> |
| B | The Crazy Tourist | <https://www.thecrazytourist.com/15-best-things-burgas-bulgaria/> |
| C | Trip101 | <https://trip101.com/article/things-to-do-in-burgas-bulgaria> |
| D | Kami and the Rest of the World | <https://www.mywanderlust.pl/things-to-do-in-burgas-bulgaria/> |
| E | Ms Travel Solo | <https://www.mstravelsolo.com/things-to-do-in-burgas-bulgaria/> |
| F | Wanderlog | <https://wanderlog.com/list/geoCategory/1587802/top-things-to-do-and-attractions-in-burgas> |
| G | Lonely Planet | <https://www.lonelyplanet.com/bulgaria/black-sea-coast/burgas> |
| H | In Your Pocket | <https://www.inyourpocket.com/Burgas/Sightseeing> |
| I | Wikivoyage | <https://en.wikivoyage.org/wiki/Burgas> |
| J | Tripadvisor | <https://www.tripadvisor.com/Attractions-g635766-Activities-Burgas_Burgas_Province.html> |
| K | Kayak | <https://www.kayak.co.uk/Burgas.41616.guide> |
| L | ArrivalGuides | <https://www.arrivalguides.com/en/Travelguides/Europe/Bulgaria/Burgas/doandsee> |
| M | Go To Burgas, official top 10 | <https://l.gotoburgas.com/> |
| N | Excedo Travel | <https://www.excedotravel.com/burgas-highlights-things-to-see-and-do-eurovision-2027/> |
| O | Tours Bulgaria | <https://toursbulgaria.com/burgas-attractions> |
| P | Tonkosti Turizma | <https://tonkosti.ru/Достопримечательности_Бургаса> |
| R | BurgasNow | <https://burgasnow.com/bg/zabelezhitelnosti> |

## Ranking

| # | Place | Guides | Listed in |
|---|---|---|---|
| 1 | Sea Garden | 17 | all |
| 2 | Archaeological Museum | 14 | B C D E F G H I J K L N O R |
| 3 | St Anastasia Island (monastery museum) | 14 | A B E F G H J K L M N O P R |
| 4 | Ethnographic Museum | 14 | A B C E F G H I J K L O P R |
| 5 | Lake Atanasovsko | 13 | A C D E F J K L M N O P R |
| 6 | Sts Cyril and Methodius Cathedral | 11 | D E F G I J K L N O P |
| 7 | The Pier (Mosta) | 10 | A B C D F I L M N R |
| 8 | Aquae Calidae (museum) | 9 | A H J L M N O P R |
| 9 | Natural History Museum | 8 | D E F G H I J R |
| 10 | History Museum | 8 | D E F H I J L R |
| 11 | Poda Nature Centre | 7 | A B C F G N R |
| 12 | Armenian Church | 7 | B C F G I J K |
| 13 | Aviation Museum | 7 | A C D F J L M |
| 14 | Petko Zadgorski Art Gallery | 4 | F H I P |
| 15 | Lighthouse | 4 | C D E L |
| 16 | City beaches | 3 | B C M |
| 17 | Aleksandrovska | 3 | D P R |
| 18 | Bogoridi | 3 | D P R |
| 19 | Deultum–Debelt | 3 | B F P |
| 20 | Alyosha Monument | 2 | E G |
| 21 | PlanetUm | 2 | F J |
| 22 | Petya Dubarova House Museum | 2 | H L |
| 23 | Zoo | 1 | F |
| 24 | Port | 1 | M |
| 25 | Church of the Holy Virgin | 1 | O |
| 26 | Museum of the Impossible | 1 | J, as "Museum of Illusions" (assumed to be the same place; opened October 2024) |
| 27 | Georgi Baev Gallery-Museum | 1 | H |
| 28 | Museum of Salt, Burgas saltworks | 1 | R |

## Travel times

Times without "about" are routes from the door (OpenStreetMap). Those marked "about" are estimates from the map or
from a guide's stated distance and should be checked by the owner: Lake Atanasovsko, Aquae Calidae, Aviation Museum,
Lighthouse, Deultum, Petya Dubarova, Georgi Baev, Museum of Salt. The two minutes to the Museum of the Impossible come
from its address, ul. "Lermontov" 7 (the apartment is at 29).
