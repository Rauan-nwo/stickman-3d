# L007 — карта разметки рассказчика на весь фильм (v2)

Машинная версия — `marks_full.json` (её читает `v2_voice.py`). Принципы — `../voice_audition/marks.md` (вариант A пробы, Wade 2.0).
Слова — из `../script.md`, не менялись (скрипт сверяет). Метки вслух не читаются.

## Классы подачи

| класс | что | emotion | speed к старой строке | gain, дБ | метка |
|---|---|---|---|---|---|
| N | рассказ | neutral | +0 | +0.0 | `` |
| T | тихая угроза | serious | -4 | -0.5 | `` |
| M | тайна / понижение | mysterious | -6 | -2.0 | `<volume ratio="0.8"/>` |
| R | подъём | excited | +6 | +1.5 | `` |
| D | напор | determined | +4 | +1.0 | `` |
| W | тепло / передышка | contemplative | -6 | -1.0 | `` |
| H | тяжесть | sad | -8 | -1.5 | `` |
| Q | вопрос зрителю | curious | -2 | +0.0 | `` |
| P | личный голос / ирония | content | +2 | +0.5 | `` |

Ограничение картинки: строка встаёт в старое начало и вписывается в старую длительность (atempo 0,88–1,12, паузы между
предложениями / на метках). Поэтому speed — от старой строки ± класс, а не абсолютные 74–102 пробы: окна старой озвучки на
~180 сл/мин внутри строки, медленная подача пробы в них не влезает. Контраст держат класс, метки пауз и громкость.

## Строки

| стр. | бит | класс | emotion | speed (было) | gain | окно, с | текст с метками |
|---|---|---|---|---|---|---|---|
| 1 | 0 | M | mysterious | 80 (86) | +0.0 | 4.52 | <volume ratio="0.8"/> New York. <break time="0.4s"/> Friday, September 24th, 1869. |
| 2 | 0 | T | serious | 94 (88) | +1.0 | 2.66 | In this room, <break time="0.2s"/> men are screaming for gold. |
| 3 | 0 | R | excited | 94 (88) | +1.5 | 3.72 | The loudest of them is Jim Fisk. He's buying everything. |
| 4 | 0 | M | mysterious | 80 (86) | -1.0 | 5.75 | Behind that door sits his partner, Jay Gould. <break time="0.3s"/> <volume ratio="0.8"/> He isn't screaming. <break time="0.25s"/> <volume ratio="0.6"/> He's whispering. |
| 5 | 0 | M | mysterious | 78 (84) | -2.0 soft -5 | 4.54 | <volume ratio="0.7"/> And by most accounts, what he's whispering is: <break time="0.6s"/> <speed ratio="0.8"/> sell. |
| 6 | 0 | T | serious | 82 (86) | -0.5 | 5.26 | Only one of these two men knows that the President of the United States is about to <break time="0.3s"/> ruin them both. |
| 7 | 0 | H | calm | 70 (78) | -1.5 | 2.47 | He decided <break time="0.2s"/> not to tell the other one. |
| 8 | 1 | T | serious | 86 (90) | -0.5 | 6.74 | Rewind ninety minutes. <break time="0.35s"/> Gold is at one forty-five. <break time="0.35s"/> By noon, fortunes will be gone. |
| 9 | 1 | W | contemplative | 82 (88) | -1.0 | 6.08 | To understand this morning, we have to go back — to a dairy farm, and a boy nobody noticed. |
| 10 | 1 | R | excited | 104 (98) | +1.5 | 4.28 | Along the way, you'll see a fifty-thousand-dollar bet that nobody would take. |
| 11 | 1 | R | excited | 106 (100) | +1.5 | 3.00 | A bank account opened in the name of the President's secretary. |
| 12 | 1 | R | excited | 106 (100) | +1.5 | 3.39 | A dinner on a steamboat. A letter from the First Lady. |
| 13 | 1 | R | excited | 106 (100) | +1.5 | 1.99 | A four-million-dollar telegram. |
| 14 | 1 | T | serious | 94 (98) | -0.5 | 2.08 | And an opera house guarded by thugs. |
| 15 | 1 | P | content | 92 (90) | +0.5 | 2.62 | Okay. <break time="0.4s"/> <emotion value="happy"/> Let's start with the quiet one. |
| 16 | 2 | W | contemplative | 86 (92) | -1.0 | 4.63 | Roxbury, New York. Eighteen thirty-six. A poor dairy farm. |
| 17 | 2 | N | neutral | 92 (92) | +0.0 | 4.74 | A boy is born here. Jason Gould. Later he trims the name down to Jay. |
| 18 | 2 | N | neutral | 92 (92) | +0.0 | 3.80 | He pays for his own schooling — by keeping the books at a blacksmith's shop. |
| 19 | 2 | T | serious | 88 (92) | -0.5 | 4.24 | A kid who learns early that the man with the ledger knows more than the man with the hammer. |
| 20 | 2 | M | mysterious | 86 (92) | -2.0 | 2.30 | <volume ratio="0.8"/> And remember this farm. <break time="0.3s"/> We're coming back to it. |
| 21 | 2 | N | neutral | 92 (92) | +0.0 | 3.56 | By eighteen fifty-six he's a partner in a tannery in Pennsylvania. |
| 22 | 2 | N | neutral | 92 (92) | +0.0 | 3.97 | He buys out one partner. Then finds another. Charles Leupp. |
| 23 | 2 | H | sad | 84 (92) | -1.5 | 3.78 | Then comes the panic of eighteen fifty-seven. Leupp is ruined. |
| 24 | 2 | M | mysterious | 86 (92) | -2.0 | 3.65 | <volume ratio="0.8"/> And Gould? <break time="0.5s"/> He buys up the partnership's property. <break time="0.3s"/> Cheap. |
| 25 | 2 | Q | curious | 90 (92) | +0.0 | 5.05 | Okay. Notice the pattern? A partner goes down — and Gould ends up with the property. |
| 26 | 2 | M | mysterious | 86 (92) | -2.0 | 0.86 | <volume ratio="0.8"/> Hold on to that. |
| 27 | 2 | N | neutral | 92 (92) | +0.0 | 4.57 | About ten years later, he's on Wall Street, fighting over a railroad called the Erie. |
| 28 | 2 | N | neutral | 92 (92) | +0.0 | 2.03 | Cornelius Vanderbilt wants to buy it. |
| 29 | 2 | R | excited | 98 (92) | +1.5 | 4.91 | So Gould and his partners simply issue new shares. The more he buys, the more they make. |
| 30 | 2 | R | excited | 98 (92) | +1.5 | 6.18 | Arrest warrants go out. So they run — across the Hudson, to a hotel in Jersey City, out of New York's reach. |
| 31 | 2 | P | content | 94 (92) | +0.5 | 3.70 | With six million dollars. Or seven. The sources can't agree. |
| 32 | 2 | M | mysterious | 86 (92) | -2.0 | 6.02 | <volume ratio="0.8"/> Then Gould travels to Albany, to the state legislature. Reportedly with about half a million dollars in cash. |
| 33 | 2 | T | serious | 88 (92) | -0.5 | 3.28 | And the legislature… <break time="0.5s"/> makes the new shares legal. |
| 34 | 2 | T | serious | 88 (92) | -0.5 | 2.57 | And Jay Gould becomes president of the Erie. |
| 35 | 2 | Q | curious | 90 (92) | +0.0 | 3.15 | But a quiet man needs somebody loud. Right? |
| 36 | 2 | P | content | 94 (92) | +0.5 | 1.20 | Meet Jim Fisk. |
| 37 | 2 | P | content | 94 (92) | +0.5 | 3.79 | He's called Colonel — nominal commander of a National Guard regiment. |
| 38 | 2 | P | content | 94 (92) | +0.5 | 4.00 | He owns an actual opera house. The railroad's offices are inside it. |
| 39 | 2 | P | content | 94 (92) | +0.5 | 7.09 | Next door, he keeps an apartment for his mistress, Josie Mansfield. And he builds a covered passage between the two buildings. |
| 40 | 2 | N | neutral | 92 (92) | +0.0 | 3.91 | Polite society can't stand him. The working men of New York love him. |
| 41 | 2 | P | content | 94 (92) | +0.5 | 3.95 | So that's the team. One you never see. And one you can't miss. |
| 42 | 2 | D | determined | 96 (92) | +1.0 | 3.24 | They've survived Vanderbilt. Now Gould wants something bigger. |
| 43 | 2 | Q | curious | 90 (92) | +0.0 | 1.71 | But what's bigger than a railroad? |
| 44 | 3 | D | determined | 94 (90) | +1.0 | 3.20 | Gold. Give me sixty seconds on money. Stay with me. |
| 45 | 3 | N | neutral | 90 (90) | +0.0 | 6.18 | After the Civil War, America runs on paper dollars. Greenbacks. And you can't trade them in for gold. |
| 46 | 3 | N | neutral | 90 (90) | +0.0 | 2.45 | So gold has a price of its own — in paper. |
| 47 | 3 | N | neutral | 90 (90) | +0.0 | 9.74 | In August, eighteen sixty-nine, the board in the Gold Room says about one thirty-two. Meaning: a hundred and thirty-two paper dollars buys a hundred dollars in gold. |
| 48 | 3 | M | mysterious | 84 (90) | -2.0 | 2.30 | <volume ratio="0.8"/> Here's the trick. This market is small. |
| 49 | 3 | D | determined | 94 (90) | +1.0 | 7.67 | Brokers here sell gold they've only borrowed. So if one buyer quietly holds more claims than there's gold in town — they all pay his price. |
| 50 | 3 | P | content | 92 (90) | +0.5 | 4.31 | That's a corner. It's like owning every umbrella in town on the day it rains. |
| 51 | 3 | D | determined | 94 (90) | +1.0 | 7.15 | Gould's ring will end up with claims on fifty to sixty million dollars. About three times the gold publicly on offer in New York. |
| 52 | 3 | T | serious | 86 (90) | -0.5 | 3.52 | So who's the mark? Not one rich fool. <break time="0.3s"/> The whole market. |
| 53 | 3 | M | mysterious | 84 (90) | -2.0 | 2.37 | <volume ratio="0.8"/> One problem. It's sitting in a vault. |
| 54 | 3 | T | serious | 86 (90) | -0.5 | 5.67 | The U.S. Treasury holds about a hundred million dollars in gold. And Secretary Boutwell has been selling it. |
| 55 | 3 | T | serious | 86 (90) | -0.5 | 2.49 | If Washington sells, the corner is dead. |
| 56 | 3 | T | serious | 86 (90) | -0.5 | 3.66 | So Gould doesn't have to beat the government. He needs it to do nothing. |
| 57 | 3 | Q | curious | 88 (90) | +0.0 | 2.44 | But how do you get a President to do nothing? |
| 58 | 4 | M | mysterious | 86 (92) | -2.0 | 1.32 | <volume ratio="0.8"/> You start with his family. |
| 59 | 4 | N | neutral | 92 (92) | +0.0 | 8.39 | This is Abel Corbin. A former Washington official. And, more to the point — he's married to Jennie Grant. The President's sister. |
| 60 | 4 | N | neutral | 92 (92) | +0.0 | 5.84 | With Corbin's backing, a new man lands in the Treasury's New York office. General Daniel Butterfield. |
| 61 | 4 | M | mysterious | 86 (92) | -2.0 | 4.65 | <volume ratio="0.8"/> Butterfield receives a check for ten thousand dollars. One source calls it a loan. |
| 62 | 4 | P | content | 94 (92) | +0.5 | 3.21 | His salary? Eight thousand. <break time="0.5s"/> A year. |
| 63 | 4 | M | mysterious | 86 (92) | -2.0 | 1.73 | <volume ratio="0.8"/> But Gould wants someone closer. |
| 64 | 4 | T | serious | 88 (92) | -0.5 | 5.69 | So he opens an account. Half a million dollars in gold — in the name of Horace Porter. Grant's secretary. |
| 65 | 4 | T | serious | 88 (92) | -0.5 | 2.35 | And Porter says no. <break time="0.5s"/> In writing. |
| 66 | 4 | N | neutral | 92 (92) | +0.0 | 2.84 | That's your account in the name of the President's secretary. |
| 67 | 4 | N | neutral | 92 (92) | +0.0 | 5.28 | Then Corbin tries the First Lady. A half share in a quarter of a million dollars in bonds. |
| 68 | 4 | N | neutral | 92 (92) | +0.0 | 1.34 | She turns it down too. |
| 69 | 4 | Q | curious | 90 (92) | +0.0 | 1.88 | But what if Porter had said yes? |
| 70 | 4 | M | mysterious | 86 (92) | -2.0 | 6.26 | <volume ratio="0.8"/> Imagine. Every message to the President crosses one desk. And the man at that desk owns gold. |
| 71 | 4 | M | mysterious | 86 (92) | -2.0 | 3.11 | <volume ratio="0.8"/> Gould wouldn't need a brother-in-law. He'd have the front door. |
| 72 | 4 | T | serious | 88 (92) | -0.5 | 1.26 | But that's not what happened. |
| 73 | 4 | N | neutral | 92 (92) | +0.0 | 3.35 | What happened: two people close to Grant turned the money down. |
| 74 | 4 | Q | curious | 90 (92) | +0.0 | 4.28 | So he'd have to work on the President himself. But where do you corner a President? |
| 75 | 5 | M | mysterious | 86 (92) | -2.0 | 0.80 | <volume ratio="0.8"/> On a boat. |
| 76 | 5 | N | neutral | 92 (92) | +0.0 | 9.37 | June, eighteen sixty-nine. Grant spends an evening in Jim Fisk's box at the theater. Then he boards a Fisk-and-Gould steamboat, bound for Fall River. |
| 77 | 5 | P | content | 94 (92) | +0.5 | 2.44 | Dinner is served. And we'll watch it twice. |
| 78 | 5 | N | neutral | 92 (92) | +0.0 | 3.49 | Version one is Gould's — the way he later told it to Congress. |
| 79 | 5 | R | excited | 98 (92) | +1.5 | 8.25 | He lays out a theory. Expensive gold means a cheap dollar. A cheap dollar means American grain sells abroad. Farmers get rich. Everybody's happy. |
| 80 | 5 | N | neutral | 98 (92) | +0.0 | 2.51 | So the government should simply leave gold alone. |
| 81 | 5 | T | serious | 88 (92) | -0.5 | 7.76 | Grant listens. And then, by Gould's own account, he says the country's prosperity is "fictitious" — and that the bubble… |
| 82 | 5 | P | content | 94 (92) | +0.5 | 3.18 | Gould said the remark landed on them "like a wet blanket." |
| 83 | 5 | M | mysterious | 86 (92) | -2.0 | 2.42 | <volume ratio="0.8"/> Now. Same table. The other chair. |
| 84 | 5 | W | contemplative | 86 (92) | -1.0 | 4.08 | Grant left no version of this dinner. So this one, we're imagining. |
| 85 | 5 | M | mysterious | 86 (92) | -2.0 | 6.49 | <volume ratio="0.8"/> A small man leaning in. A loud man filling glasses. Both very curious what a President thinks about gold. |
| 86 | 5 | Q | curious | 90 (92) | +0.0 | 4.64 | That's your dinner on a steamboat. One dinner, two memories. So who do you believe? |
| 87 | 5 | M | mysterious | 86 (92) | -2.0 | 3.19 | <volume ratio="0.8"/> Either way, it sounded a lot like no. But… |
| 88 | 6 | W | contemplative | 76 (82) | -1.0 | 4.59 | Pause. <break time="0.6s"/> Back in the Gold Room, the board says one fifty. |
| 89 | 6 | W | calm | 76 (82) | -1.0 | 3.47 | Fisk is still shouting. That door is still closed. |
| 90 | 6 | Q | curious | 80 (82) | +0.0 | 6.15 | And here's a question for you. <break time="0.3s"/> If the President of the United States had just told you no — <break time="0.3s"/> would you stop? |
| 91 | 6 | M | content | 76 (82) | -0.5 | 3.47 | Most people would. <break time="0.6s"/> <volume ratio="0.85"/> But Jay Gould kept buying. |
| 92 | 7 | R | excited | 98 (92) | +1.5 | 7.41 | After that, the ring keeps finding the President. At Corbin's mansion. In Gould's car on the Erie. In Newport. |
| 93 | 7 | R | excited | 98 (92) | +1.5 | 3.90 | And Gould's position grows. From ten million dollars to eighteen. |
| 94 | 7 | T | serious | 88 (92) | -0.5 | 5.59 | It isn't smooth. In two days in early September, he loses more than a hundred thousand dollars. |
| 95 | 7 | R | excited | 98 (92) | +1.5 | 6.03 | And now the loud one is in. By one estimate, Jim Fisk puts about seven million dollars into gold. |
| 96 | 7 | R | excited | 98 (92) | +1.5 | 3.21 | On September eighth he's reported bragging that he's still got… |
| 97 | 7 | T | serious | 88 (92) | -0.5 | 3.39 | Now cut to another desk. Washington. September twelfth. |
| 98 | 7 | T | serious | 88 (92) | -0.5 | 3.33 | Grant tells Secretary Boutwell: don't sell gold. Not yet. |
| 99 | 7 | M | mysterious | 86 (92) | -2.0 | 3.04 | <volume ratio="0.8"/> Two men at two desks. Neither can see the other. |
| 100 | 7 | N | neutral | 92 (92) | +0.0 | 6.04 | And Corbin pushes his luck. He writes to the President: please — keep the government out of the gold market. |
| 101 | 7 | Q | curious | 90 (92) | +0.0 | 3.08 | Why would his brother-in-law care so much about gold? |
| 102 | 7 | M | mysterious | 86 (92) | -2.0 | 2.13 | <volume ratio="0.8"/> Grant asks himself the same thing. |
| 103 | 7 | M | mysterious | 86 (92) | -2.0 | 4.34 | <volume ratio="0.8"/> And the First Lady writes a letter. Not to Corbin. To Corbin's wife. |
| 104 | 7 | W | contemplative | 86 (92) | -1.0 | 4.58 | We don't have her exact words, so we won't invent them. We know it was a rebuke. |
| 105 | 7 | M | mysterious | 86 (92) | -2.0 | 4.81 | <volume ratio="0.8"/> That's the letter from the First Lady. You've seen the envelope. <break time="0.5s"/> Jay Gould hasn't. |
| 106 | 7 | R | excited | 98 (92) | +1.5 | 3.74 | But in New York, nobody knows. And the numbers look beautiful. |
| 107 | 8 | R | excited | 98 (92) | +1.5 | 4.35 | Wednesday, September twenty-second. Gold closes at one forty-one. |
| 108 | 8 | R | excited | 98 (92) | +1.5 | 5.00 | On paper, the ring makes about one and three-quarter million dollars. <break time="0.5s"/> In a day. |
| 109 | 8 | P | content | 94 (92) | +0.5 | 3.74 | That's General Butterfield's salary — for more than two hundred years. |
| 110 | 8 | P | content | 94 (92) | +0.5 | 3.06 | Fisk is celebrating. Honestly? I would be too. |
| 111 | 8 | M | mysterious | 86 (92) | -2.0 | 1.64 | <volume ratio="0.8"/> But you know something they don't. |
| 112 | 8 | T | serious | 88 (92) | -0.5 | 7.36 | Follow the envelope. From Grant — to Julia. From Julia — to Jennie, his sister. From Jennie — to her husband. |
| 113 | 8 | M | mysterious | 86 (92) | -2.0 | 2.09 | <volume ratio="0.8"/> And from Corbin — <break time="0.3s"/> to Jay Gould. |
| 114 | 8 | T | serious | 88 (92) | -0.5 | 5.38 | The game is blown. And the chain has one more link. Jim Fisk. <break time="0.5s"/> Right? |
| 115 | 9 | T | serious | 88 (92) | -0.5 | 3.22 | Gold Room. One fifty-five. The clock is louder. |
| 116 | 9 | M | mysterious | 86 (92) | -2.0 | 2.96 | <volume ratio="0.8"/> Remember that closed door? Here's how it got closed. |
| 117 | 9 | N | neutral | 92 (92) | +0.0 | 5.47 | First, Gould makes Corbin an offer. A hundred thousand dollars — to get out of the speculation. |
| 118 | 9 | M | mysterious | 86 (92) | -2.0 | 4.31 | <volume ratio="0.8"/> Then — and this part we're imagining — he walks to his partner's office. |
| 119 | 9 | M | mysterious | 86 (92) | -2.0 | 1.55 | <volume ratio="0.8"/> He raises his hand to knock. |
| 120 | 9 | H | calm | 96 (92) | -1.5 | 0.85 | And he doesn't. |
| 121 | 9 | T | serious | 88 (92) | -0.5 | 6.77 | Here's what the accounts say. Gould starts selling. Quietly, through his own firms. While Fisk keeps buying. |
| 122 | 9 | N | neutral | 92 (92) | +0.0 | 4.71 | Thursday, September twenty-third. Gold closes at one forty-four and a half. |
| 123 | 9 | R | excited | 98 (92) | +1.5 | 4.13 | And in the Gold Room, according to one early account, Fisk offers a bet. |
| 124 | 9 | M | mysterious | 86 (92) | -2.0 | 1.03 | <volume ratio="0.8"/> Nobody takes it. |
| 125 | 9 | W | contemplative | 86 (92) | -1.0 | 3.74 | Let's put Gould in the room. He looks at his partner. And he nods. |
| 126 | 9 | P | content | 94 (92) | +0.5 | 3.02 | Nice moment. Partners. <break time="0.5s"/> Now watch it again. |
| 127 | 9 | M | mysterious | 86 (92) | -2.0 | 3.37 | <volume ratio="0.8"/> Same second. Same nod. But look under the table. |
| 128 | 9 | M | mysterious | 86 (92) | -2.0 | 2.71 | A note, passed to a broker. <break time="0.3s"/> <volume ratio="0.7"/> One word on it. |
| 129 | 9 | N | neutral | 92 (92) | +0.0 | 4.90 | The note is our picture. The selling comes from later accounts — and some call it plain hedging. |
| 130 | 9 | P | content | 94 (92) | +0.5 | 3.11 | So that's your fifty-thousand-dollar bet that nobody would take. |
| 131 | 9 | T | serious | 88 (92) | -0.5 | 6.97 | Meanwhile, Washington. Same Thursday. Grant and Boutwell agree: if gold keeps climbing, the Treasury sells. |
| 132 | 9 | Q | curious | 90 (92) | +0.0 | 1.75 | But what if Gould had knocked? |
| 133 | 9 | M | mysterious | 86 (92) | -2.0 | 6.13 | <volume ratio="0.8"/> Two partners, selling together. The price slides on Thursday. No Friday. No telegram. |
| 134 | 9 | T | serious | 88 (92) | -0.5 | 1.26 | But that's not what happened. |
| 135 | 9 | W | contemplative | 76 (82) | -1.0 | 4.24 | Thursday night. The Gold Room is empty. Take a breath. |
| 136 | 9 | W | contemplative | 76 (82) | -1.0 | 8.40 | Gould knows about the letter. Grant knows what he'll do tomorrow. And Jim Fisk? <break time="0.5s"/> Jim Fisk knows the price is going up. |
| 137 | 9 | M | mysterious | 76 (82) | -2.0 | 3.82 | <volume ratio="0.8"/> So what happens when all three clocks hit the same second? |
| 138 | 10 | T | serious | 96 (100) | -0.5 | 1.91 | Friday, September twenty-fourth. |
| 139 | 10 | N | neutral | 100 (100) | +0.0 | 7.10 | Most of this morning comes from one historian, E. Benjamin Andrews, writing decades later. So — by his account. |
| 140 | 10 | R | excited | 106 (100) | +1.5 | 3.08 | The room is full two hours before trading opens. |
| 141 | 10 | D | determined | 104 (100) | +1.0 | 4.42 | Fisk's broker is a man named Albert Speyers. His orders are simple. Buy. |
| 142 | 10 | R | excited | 110 (104) | +1.5 | 3.33 | One forty-five. One forty-nine. One fifty. |
| 143 | 10 | R | excited | 106 (100) | +1.5 | 1.92 | Men in the crowd threaten to shoot him. |
| 144 | 10 | R | excited | 110 (104) | +1.5 | 3.61 | He keeps going. Fifty-one. Fifty-two. Fifty-four. |
| 145 | 10 | T | serious | 96 (100) | -0.5 | 3.48 | One fifty-five. <break time="0.3s"/> You know this number. This is where we came in. |
| 146 | 10 | D | determined | 104 (100) | +1.0 | 4.10 | Now look at the two counters. Fisk's is climbing. Gould's has gone dark. |
| 147 | 10 | R | excited | 106 (100) | +1.5 | 4.19 | The price breaks above one sixty. How far above? The sources fight about it. |
| 148 | 10 | D | determined | 104 (100) | +1.0 | 5.87 | And Fisk has a list. About two hundred and fifty brokers he means to force to settle — <break time="0.25s"/> at one sixty. |
| 149 | 10 | M | mysterious | 94 (100) | -3.0 | 3.81 | <volume ratio="0.7"/> And in Washington, a quiet man finally says <break time="0.4s"/> one word. |
| 150 | 10 | T | serious | 96 (100) | -0.5 | 3.72 | Four million dollars of Treasury gold. Boutwell puts the order on the wire. |
| 151 | 10 | W | contemplative | 78 (84) | -1.0 | 6.07 | Months. <break time="0.35s"/> Days. <break time="0.35s"/> Minutes. <break time="0.4s"/> Three clocks. <break time="0.5s"/> One second. |
| 152 | 10 | T | serious | 96 (100) | -0.5 | 1.92 | That's your four-million-dollar telegram. |
| 153 | 10 | H | sad | 92 (100) | -1.0 | 3.40 | One sixty becomes one thirty-eight. In minutes. |
| 154 | 10 | H | sad | 98 (100) | -2.0 | 1.52 | Then one thirty-three. |
| 155 | 10 | Q | curious | 98 (100) | +0.0 | 3.00 | Four million against fifty. Why did that work? |
| 156 | 10 | N | neutral | 100 (100) | +0.0 | 6.09 | By the same account, Fisk explained it best himself: "Our phantom gold can't stand the weight of the real stuff." |
| 157 | 10 | M | mysterious | 94 (100) | -2.0 | 2.35 | <volume ratio="0.8"/> And then, they say, he adds: |
| 158 | 10 | H | sad | 92 (100) | -1.5 | 6.79 | An hour ago he was the clown. Look at him now. He bought at the top — while, by most accounts, his partner sold. |
| 159 | 10 | M | mysterious | 94 (100) | -2.0 | 2.62 | <volume ratio="0.8"/> But hold that sympathy. <break time="0.5s"/> You'll want it back. |
| 160 | 11 | H | sad | 74 (82) | -1.5 | 7.05 | By Andrews's count, brokers who borrowed gold at one thirty-five must now settle. Many at one forty-eight. |
| 161 | 11 | H | sad | 74 (82) | -1.5 | 2.84 | Within a week, stocks are down twenty percent. |
| 162 | 11 | H | sad | 74 (82) | -1.5 | 1.40 | And then it leaves Wall Street. |
| 163 | 11 | W | contemplative | 76 (82) | -1.0 | 4.14 | Remember the farm? Picture one just like it. A farmer with wheat to sell. |
| 164 | 11 | H | sad | 74 (82) | -1.5 | 4.28 | Before: a dollar forty a bushel. After: seventy-seven cents. |
| 165 | 11 | H | sad | 88 (82) | -1.5 | 2.64 | About half of America's workers are farmers. |
| 166 | 11 | H | sad | 86 (82) | -1.5 soft -3 | 1.75 | He never set foot in the Gold Room. |
| 167 | 11 | Q | curious | 86 (82) | +0.0 | 1.54 | So who paid for all this? |
| 168 | 12 | T | serious | 88 (92) | -0.5 | 6.99 | Not the two partners. By one account, they dig in at the opera house — behind hired thugs, hiding from the crowd. |
| 169 | 12 | N | neutral | 92 (92) | +0.0 | 2.26 | That's your opera house guarded by thugs. |
| 170 | 12 | M | mysterious | 86 (92) | -2.0 | 4.68 | <volume ratio="0.8"/> And now, the third turn. Remember poor, betrayed Jim Fisk? |
| 171 | 12 | P | content | 94 (92) | +0.5 | 5.20 | He declares his orders "off." He blames his own brokers. He just… <break time="0.35s"/> doesn't pay. |
| 172 | 12 | T | serious | 88 (92) | -0.5 | 2.45 | And he still collects everything that's owed to him. |
| 173 | 12 | T | serious | 88 (92) | -0.5 | 5.23 | Friendly judges — "thieves' judges," Andrews calls them — block the claims against the ring. |
| 174 | 12 | N | neutral | 92 (92) | +0.0 | 3.51 | Congress investigates. The chairman is James Garfield. |
| 175 | 12 | N | neutral | 92 (92) | +0.0 | 7.09 | His report, in March eighteen seventy, clears Grant and condemns Gould and Corbin. Butterfield has already resigned. |
| 176 | 12 | H | sad | 84 (92) | -1.5 | 4.05 | Condemned — <break time="0.3s"/> on paper. In our sources, that's where it ends. |
| 177 | 12 | Q | curious | 90 (92) | +0.0 | 8.96 | Did Gould get rich that Friday? Honestly — we don't know. One source says a small profit. Another: maybe twelve million. Nobody's sure. |
| 178 | 12 | Q | curious | 90 (92) | +0.0 | 2.39 | What if that telegram had gone out a day later? |
| 179 | 12 | R | excited | 98 (92) | +1.5 | 5.08 | Fisk's list. Two hundred and fifty brokers, settling at one sixty. The corner works. |
| 180 | 12 | T | serious | 88 (92) | -0.5 | 1.26 | But that's not what happened. |
| 181 | 12 | Q | curious | 90 (92) | +0.0 | 3.63 | So what did happen — to the loud one, and the quiet one? |
| 182 | 13 | W | contemplative | 84 (90) | -1.0 | 4.38 | January sixth, eighteen seventy-two. The Grand Central Hotel. |
| 183 | 13 | H | sad | 82 (90) | -1.5 | 4.10 | Josie Mansfield has left Fisk for one of his partners, Edward Stokes. |
| 184 | 13 | H | sad | 82 (90) | -1.5 | 6.39 | Stokes shoots him. In the arm and the stomach. Fisk dies the next morning — after naming his killer. |
| 185 | 13 | H | sad | 82 (90) | -1.5 | 4.52 | Some twenty thousand people file past his body. In his own opera house. |
| 186 | 13 | M | mysterious | 84 (90) | -2.0 | 3.89 | <volume ratio="0.8"/> And the quiet one? Western Union. The Union Pacific Railroad. |
| 187 | 13 | H | sad | 82 (90) | -1.5 | 4.75 | Jay Gould dies in eighteen ninety-two, at fifty-six. <break time="0.3s"/> Tuberculosis. |
| 188 | 13 | T | serious | 86 (90) | -0.5 | 5.34 | He leaves about seventy-two million dollars. By one estimate, around two and a half billion today. |
| 189 | 13 | M | mysterious | 84 (90) | -2.0 | 4.69 | <volume ratio="0.8"/> One more time. Gold at one fifty-five. But now we're on the other side of that door. |
| 190 | 13 | W | contemplative | 80 (86) | -1.0 | 6.72 | One of them shouted, <break time="0.25s"/> and became a legend. <break time="0.5s"/> One of them whispered, <break time="0.25s"/> and died with seventy-two million. |
| 191 | 13 | P | content | 90 (88) | +0.5 | 7.66 | So tell me in the comments. The loud one, who pulls you in? Or the quiet one, who gets out first? Who's your partner? |
| 192 | 13 | M | mysterious | 80 (86) | -1.0 | 6.79 | <volume ratio="0.8"/> And if you think nobody would try this again… <break time="0.6s"/> A century later, two brothers from Texas tried it with silver. |

## Sources
- `production/L007/script.md`
- `production/L007/voice_audition/marks.md`
- `raw/research/2026-11-24-toples-delivery-study.md`
- `raw/research/2026-12-01-thriller-doc-story-craft.md`
