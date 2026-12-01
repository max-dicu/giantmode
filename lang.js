'use strict';
// GIANT MODE: Sprachen + Sprachwahl im Riesen-Look (Sprachen als riesige Bauklötze, ein Winzling läuft vorbei)
(function () {
  if (!window.LangKit) return;
  const data = `▶ SPIELEN|▶ PLAY|▶ JOACĂ|▶ ИГРАЙ|▶ OYNA|▶ ИГРАТЬ
▶ WEITERSPIELEN|▶ CONTINUE|▶ CONTINUĂ|▶ ПРОДЪЛЖИ|▶ DEVAM ET|▶ ПРОДОЛЖИТЬ
🧸 Spielzeugkiste|🧸 Toy box|🧸 Cutia cu jucării|🧸 Кутия с играчки|🧸 Oyuncak kutusu|🧸 Ящик с игрушками
🎮 Steuerung|🎮 Controls|🎮 Controale|🎮 Управление|🎮 Kontroller|🎮 Управление
⚙️ Einstellungen|⚙️ Settings|⚙️ Setări|⚙️ Настройки|⚙️ Ayarlar|⚙️ Настройки
🔁 Neues Spiel|🔁 New game|🔁 Joc nou|🔁 Нова игра|🔁 Yeni oyun|🔁 Новая игра
🎄 Adventskalender|🎄 Advent calendar|🎄 Calendar de Advent|🎄 Адвентен календар|🎄 Advent takvimi|🎄 Адвент-календарь
Du bist 2 cm groß. Das Haus ist riesig.|You are 2 cm tall. The house is huge.|Ai 2 cm. Casa e uriașă.|Висок си 2 см. Къщата е огромна.|2 cm boyundasın. Ev devasa.|Твой рост 2 см. Дом огромный.
Klettern · Schieben · Bauen · Spielzeugautos · Riesen ausweichen|Climb · Push · Build · Toy cars · Dodge giants|Cațără-te · Împinge · Construiește · Mașinuțe · Ferește-te de giganți|Катери се · Бутай · Строй · Колички · Бягай от великаните|Tırman · İt · İnşa et · Oyuncak arabalar · Devlerden kaç|Лазай · Толкай · Строй · Машинки · Убегай от великанов
Mission|Mission|Misiune|Мисия|Görev|Миссия
Teile|parts|piese|части|parça|частей
Wo bin ich?|Where am I?|Unde sunt?|Къде съм?|Neredeyim?|Где я?
Du wurdest geschrumpft! Sammle 5 Münzen.|You've been shrunk! Collect 5 coins.|Ai fost micșorat! Adună 5 monede.|Смалиха те! Събери 5 монети.|Küçültüldün! 5 altın topla.|Тебя уменьшили! Собери 5 монет.
Gipfelstürmer|Summit stormer|Cuceritorul de vârfuri|Покорител на върхове|Zirve avcısı|Покоритель вершин
Klettere auf das Sofa. Tipp: Das Kissen auf dem Boden ist eine Stufe – spring und halt W gedrückt, dann ziehst du dich hoch.|Climb onto the sofa. Tip: the cushion on the floor is a step – jump and hold W to pull yourself up.|Urcă pe canapea. Sfat: perna de pe jos e o treaptă – sari și ține W ca să te tragi sus.|Качи се на дивана. Съвет: възглавницата на пода е стъпало – скочи и задръж W, за да се издърпаш.|Kanepeye tırman. İpucu: yerdeki yastık bir basamak – zıpla ve W'ye basılı tut, kendini yukarı çek.|Залезь на диван. Совет: подушка на полу – это ступенька: прыгни и держи W, чтобы подтянуться.
Teil 1|Part 1|Piesa 1|Част 1|Parça 1|Часть 1
Oben auf dem Bücherregal glitzert ein Teil des Wachstums-Strahls. Lauf gegen die Leiter an der Seite und halt W!|A part of the growth ray glitters on top of the bookshelf. Walk into the ladder on its side and hold W!|O piesă a razei de creștere strălucește sus pe raft. Mergi spre scara din lateral și ține W!|Част от лъча за растеж блести на върха на рафта. Тръгни към стълбата отстрани и задръж W!|Kitaplığın üstünde büyüme ışınının bir parçası parlıyor. Yandaki merdivene yürü ve W'yi basılı tut!|На верху книжного шкафа блестит часть луча роста. Иди к лесенке сбоку и держи W!
Licht an!|Lights on!|Aprinde lumina!|Светни лампата!|Işıkları aç!|Включи свет!
Geh in die Küche, kletter am Handtuch auf die Arbeitsplatte und drück den Lichtschalter.|Go to the kitchen, climb the towel onto the counter and press the light switch.|Mergi în bucătărie, urcă pe prosop pe blat și apasă întrerupătorul.|Иди в кухнята, катери се по кърпата на плота и натисни ключа за лампата.|Mutfağa git, havluya tırmanıp tezgaha çık ve ışık düğmesine bas.|Иди на кухню, залезь по полотенцу на столешницу и нажми выключатель.
Schubladen-Detektiv|Drawer detective|Detectivul sertarelor|Детектив на чекмеджета|Çekmece dedektifi|Детектив ящиков
Öffne die unteren Küchenschubladen (E). Irgendwo liegen ein Schlüssel und Klebeband.|Open the lower kitchen drawers (E). Somewhere there's a key and tape.|Deschide sertarele de jos din bucătărie (E). Undeva sunt o cheie și bandă adezivă.|Отвори долните кухненски чекмеджета (E). Някъде има ключ и тиксо.|Alttaki mutfak çekmecelerini aç (E). Bir yerde anahtar ve bant var.|Открой нижние кухонные ящики (E). Где-то лежат ключ и скотч.
Brückenbauer|Bridge builder|Constructor de poduri|Строител на мостове|Köprü ustası|Строитель мостов
Sammle 2 Bleistifte (Wohnzimmer, Kinderzimmer) und baue mit TAB eine Brücke.|Collect 2 pencils (living room, kids' room) and build a bridge with TAB.|Adună 2 creioane (sufragerie, camera copiilor) și construiește un pod cu TAB.|Събери 2 молива (хол, детска стая) и построй мост с TAB.|2 kalem topla (oturma odası, çocuk odası) ve TAB ile köprü yap.|Собери 2 карандаша (гостиная, детская) и построй мост через TAB.
Heiße Herdplatte|Hot stove|Plita fierbinte|Горещ котлон|Sıcak ocak|Горячая плита
Teil 2 liegt hinter dem glühenden Herd. Taste 1: Brücke über die Herdplatte legen!|Part 2 is behind the glowing stove. Key 1: lay the bridge over the hotplate!|Piesa 2 e după plita încinsă. Tasta 1: pune podul peste plită!|Част 2 е зад нажежения котлон. Клавиш 1: сложи моста над котлона!|Parça 2 kızgın ocağın arkasında. Tuş 1: köprüyü ocağın üstüne koy!|Часть 2 за раскалённой плитой. Клавиша 1: положи мост над плитой!
Ab in die Garage|Off to the garage|Hai în garaj|Към гаража|Garaja gir|В гараж
Durch den Flur in die Garage. Teil 3 liegt auf der Werkbank – Reifen und Werkzeugkiste sind deine Treppe.|Through the hallway into the garage. Part 3 is on the workbench – tyres and the toolbox are your stairs.|Prin hol în garaj. Piesa 3 e pe bancul de lucru – anvelopele și trusa de scule sunt scara ta.|През коридора в гаража. Част 3 е на работната маса – гумите и куфарът с инструменти са твоята стълба.|Koridordan garaja. Parça 3 tezgahta – lastikler ve alet kutusu senin merdivenin.|Через коридор в гараж. Часть 3 на верстаке – шины и ящик с инструментами твоя лестница.
Rampenprofi|Ramp pro|Expert la rampe|Професионалист на рампи|Rampa ustası|Мастер трамплинов
Lineal (Nachttisch-Schublade) + Karton (Garage) = Rampe. Flieg mit einem Spielzeugauto 1 Sekunde durch die Luft!|Ruler (nightstand drawer) + cardboard (garage) = ramp. Fly through the air for 1 second with a toy car!|Riglă (sertarul noptierei) + carton (garaj) = rampă. Zboară 1 secundă cu o mașinuță!|Линийка (чекмеджето на нощното шкафче) + картон (гараж) = рампа. Полети 1 секунда с количка!|Cetvel (komodin çekmecesi) + karton (garaj) = rampa. Oyuncak arabayla 1 saniye uç!|Линейка (ящик тумбочки) + картон (гараж) = трамплин. Пролети 1 секунду на машинке!
Das Walross-Bett|The walrus bed|Patul morsei|Леглото на моржа|Mors yatağı|Кровать моржа
Teil 4 liegt auf dem Bett beim Plüsch-Walross. Die Bettdecke hängt runter – kletter hoch!|Part 4 is on the bed next to the plush walrus. The blanket hangs down – climb up!|Piesa 4 e pe pat lângă morsa de pluș. Pătura atârnă – cațără-te!|Част 4 е на леглото до плюшения морж. Одеялото виси – катери се!|Parça 4 peluş morsun yanında yatakta. Battaniye sarkıyor – tırman!|Часть 4 на кровати у плюшевого моржа. Одеяло свисает – лезь!
Badewanne|Bathtub|Cada|Вана|Küvet|Ванна
Teil 5 liegt in der Badewanne. Über den Hocker kommst du rein, am Handtuch wieder raus.|Part 5 is in the bathtub. Use the stool to get in and the towel to get out.|Piesa 5 e în cadă. Intri pe taburet, ieși pe prosop.|Част 5 е във ваната. Влизаш през табуретката, излизаш по кърпата.|Parça 5 küvette. Tabureden gir, havludan çık.|Часть 5 в ванне. Залезай через табурет, вылезай по полотенцу.
Garten-Expedition|Garden expedition|Expediție în grădină|Експедиция в градината|Bahçe keşfi|Экспедиция в сад
Kriech durch die Katzenklappe im Wohnzimmer und finde 3 goldene Eicheln.|Crawl through the cat flap in the living room and find 3 golden acorns.|Târăște-te prin ușița pisicii din sufragerie și găsește 3 ghinde aurii.|Пропълзи през котешката вратичка в хола и намери 3 златни жълъда.|Oturma odasındaki kedi kapısından geç ve 3 altın meşe palamudu bul.|Пролезь через кошачью дверцу в гостиной и найди 3 золотых жёлудя.
Kellergeheimnis|Cellar secret|Secretul pivniței|Тайната на мазето|Bodrum sırrı|Тайна подвала
Schließ mit dem Schlüssel die Kellertür in der Küche auf. Teil 6 liegt auf den Kisten. Pass auf den Stelzer auf!|Unlock the cellar door in the kitchen with the key. Part 6 is on the crates. Watch out for the Stilt Walker!|Descuie ușa pivniței din bucătărie cu cheia. Piesa 6 e pe lăzi. Ai grijă de Picioroange!|Отключи вратата на мазето в кухнята с ключа. Част 6 е на щайгите. Пази се от Кокиларя!|Anahtarla mutfaktaki bodrum kapısını aç. Parça 6 kasaların üstünde. Uzun Bacak'a dikkat!|Открой ключом дверь в подвал на кухне. Часть 6 на ящиках. Берегись Ходулиста!
Wachse!|Grow!|Crești!|Порасни!|Büyü!|Расти!
Bring alle 6 Teile zum Wachstums-Strahl auf dem Schreibtisch im Kinderzimmer. Der Stuhl hilft – und die Bausteine!|Bring all 6 parts to the growth ray on the desk in the kids' room. The chair helps – and the building blocks!|Du toate cele 6 piese la raza de creștere de pe biroul din camera copiilor. Scaunul ajută – și cuburile!|Занеси всичките 6 части до лъча за растеж на бюрото в детската. Столът помага – и кубчетата!|6 parçanın hepsini çocuk odasındaki masadaki büyüme ışınına getir. Sandalye yardım eder – yapı taşları da!|Принеси все 6 частей к лучу роста на столе в детской. Поможет стул – и кубики!
Freies Spiel|Free play|Joc liber|Свободна игра|Serbest oyun|Свободная игра
Du hast es geschafft! Sammle alle Münzen, 15 Monster-Figuren und kauf dir Upgrades in der Spielzeugkiste.|You did it! Collect all coins, 15 monster figures and buy upgrades in the toy box.|Ai reușit! Adună toate monedele, 15 figurine de monștri și cumpără îmbunătățiri din cutia cu jucării.|Успя! Събери всички монети, 15 фигурки на чудовища и си купи подобрения от кутията с играчки.|Başardın! Tüm altınları, 15 canavar figürünü topla ve oyuncak kutusundan yükseltme al.|Получилось! Собери все монеты, 15 фигурок монстров и покупай улучшения в ящике с игрушками.
Mission geschafft!|Mission complete!|Misiune reușită!|Мисията е изпълнена!|Görev tamam!|Миссия выполнена!
aufheben|pick up|ridică|вземи|al|поднять
Bleistift|Pencil|Creion|Молив|Kalem|Карандаш
Klebeband|Tape|Bandă adezivă|Тиксо|Bant|Скотч
Karton|Cardboard|Carton|Картон|Karton|Картон
Lineal|Ruler|Riglă|Линийка|Cetvel|Линейка
Zahnseide|Dental floss|Ață dentară|Конец за зъби|Diş ipi|Зубная нить
Büroklammer|Paper clip|Agrafă|Кламер|Ataş|Скрепка
Gummiband|Rubber band|Elastic|Ластик|Lastik|Резинка
E: Kellerschlüssel nehmen|E: Take cellar key|E: Ia cheia pivniței|E: Вземи ключа за мазето|E: Bodrum anahtarını al|E: Взять ключ от подвала
E: Schublade öffnen|E: Open drawer|E: Deschide sertarul|E: Отвори чекмеджето|E: Çekmeceyi aç|E: Открыть ящик
E: Schublade schließen|E: Close drawer|E: Închide sertarul|E: Затвори чекмеджето|E: Çekmeceyi kapat|E: Закрыть ящик
E: Lichtschalter drücken|E: Press light switch|E: Apasă întrerupătorul|E: Натисни ключа|E: Işık düğmesine bas|E: Нажать выключатель
E: Licht aus|E: Lights off|E: Stinge lumina|E: Изгаси лампата|E: Işığı kapat|E: Выключить свет
E: Kellertür öffnen|E: Open cellar door|E: Deschide ușa pivniței|E: Отвори вратата на мазето|E: Bodrum kapısını aç|E: Открыть дверь в подвал
🔒 Abgeschlossen – du brauchst den Kellerschlüssel|🔒 Locked – you need the cellar key|🔒 Încuiat – ai nevoie de cheia pivniței|🔒 Заключено – трябва ти ключът за мазето|🔒 Kilitli – bodrum anahtarı lazım|🔒 Заперто – нужен ключ от подвала
E: Nach oben|E: Go upstairs|E: Sus|E: Нагоре|E: Yukarı|E: Наверх
E: Spielzeugkiste öffnen (Upgrades & Outfits)|E: Open toy box (upgrades & outfits)|E: Deschide cutia cu jucării (îmbunătățiri și ținute)|E: Отвори кутията с играчки (подобрения и облекла)|E: Oyuncak kutusunu aç (yükseltmeler ve kıyafetler)|E: Открыть ящик с игрушками (улучшения и наряды)
E: WACHSTUMS-STRAHL STARTEN!|E: START THE GROWTH RAY!|E: PORNEȘTE RAZA DE CREȘTERE!|E: ПУСНИ ЛЪЧА ЗА РАСТЕЖ!|E: BÜYÜME IŞININI BAŞLAT!|E: ЗАПУСТИТЬ ЛУЧ РОСТА!
Wachstums-Strahl|Growth ray|Raza de creștere|Лъч за растеж|Büyüme ışını|Луч роста
E: Walross knuddeln 🦭|E: Hug the walrus 🦭|E: Îmbrățișează morsa 🦭|E: Гушни моржа 🦭|E: Morsa sarıl 🦭|E: Обнять моржа 🦭
E: Figur ansehen|E: Look at figure|E: Privește figurina|E: Разгледай фигурката|E: Figüre bak|E: Рассмотреть фигурку
E: Einsteigen|E: Get in|E: Urcă|E: Качи се|E: Bin|E: Сесть
E: Aussteigen · Leertaste: Handbremse|E: Get out · Space: handbrake|E: Coboară · Spațiu: frână de mână|E: Слез · Интервал: ръчна спирачка|E: İn · Boşluk: el freni|E: Выйти · Пробел: ручник
abbauen|pack up|strânge|прибери|topla|разобрать
Brücke|Bridge|Pod|Мост|Köprü|Мост
Rampe|Ramp|Rampă|Рампа|Rampa|Трамплин
Trampolin|Trampoline|Trambulină|Батут|Trambolin|Батут
Enterhaken|Grappling hook|Cârlig de abordaj|Кука за катерене|Kanca|Крюк-кошка
Lange Planke – überbrückt Lücken und heiße Herdplatten.|Long plank – bridges gaps and hot stoves.|Scândură lungă – trece peste goluri și plite fierbinți.|Дълга дъска – прехвърля пропасти и горещи котлони.|Uzun tahta – boşlukları ve sıcak ocakları geçer.|Длинная доска – через щели и горячие плиты.
Schräge zum Hochlaufen und für Sprünge mit Autos.|Slope to walk up and to jump cars.|Pantă de urcat și pentru sărituri cu mașinile.|Наклон за изкачване и за скокове с колите.|Yukarı yürümek ve araba atlamak için eğim.|Склон, чтобы подниматься и прыгать на машинках.
Katapultiert dich sehr hoch.|Launches you very high.|Te aruncă foarte sus.|Изстрелва те много високо.|Seni çok yükseğe fırlatır.|Подбрасывает очень высоко.
Werkzeug: Ziel anvisieren, G oder Rechtsklick – zieht dich auf Kanten.|Tool: aim, G or right click – pulls you onto ledges.|Unealtă: țintește, G sau click dreapta – te trage pe margini.|Инструмент: прицели се, G или десен клик – издърпва те на ръбове.|Alet: nişan al, G veya sağ tık – seni kenarlara çeker.|Инструмент: прицелься, G или правый клик – затягивает на уступы.
🔨 Bauen|🔨 Build|🔨 Construiește|🔨 Строй|🔨 İnşa et|🔨 Строить
BAUEN|BUILD|CONSTRUIEȘTE|СТРОЙ|YAP|СТРОИТЬ
Deine Sachen|Your stuff|Lucrurile tale|Твоите неща|Eşyaların|Твои вещи
Upgrades|Upgrades|Îmbunătățiri|Подобрения|Yükseltmeler|Улучшения
Outfits|Outfits|Ținute|Облекла|Kıyafetler|Наряды
🦘 Sprungfedern|🦘 Spring shoes|🦘 Arcuri de sărit|🦘 Пружини за скок|🦘 Zıplama yayları|🦘 Пружины для прыжков
Springe viel höher|Jump much higher|Sari mult mai sus|Скачай много по-високо|Çok daha yükseğe zıpla|Прыгай намного выше
👟 Turbo-Sneaker|👟 Turbo sneakers|👟 Adidași turbo|👟 Турбо маратонки|👟 Turbo ayakkabı|👟 Турбо-кроссовки
+18 % Tempo, auch im Auto|+18 % speed, also in cars|+18 % viteză, și în mașină|+18 % скорост, и в колата|+%18 hız, arabada da|+18 % скорости, и в машине
🧲 Münzmagnet|🧲 Coin magnet|🧲 Magnet de monede|🧲 Магнит за монети|🧲 Altın mıknatısı|🧲 Магнит для монет
Münzen fliegen zu dir|Coins fly to you|Monedele zboară spre tine|Монетите летят към теб|Altınlar sana uçar|Монеты летят к тебе
❤️ Extra-Herz|❤️ Extra heart|❤️ Inimă în plus|❤️ Допълнително сърце|❤️ Ekstra kalp|❤️ Доп. сердце
4 statt 3 Herzen|4 instead of 3 hearts|4 inimi în loc de 3|4 вместо 3 сърца|3 yerine 4 kalp|4 сердца вместо 3
gekauft|bought|cumpărat|купено|alındı|куплено
angezogen|equipped|îmbrăcat|облечено|giyildi|надето
antippen zum Anziehen|tap to wear|atinge ca să îmbraci|докосни, за да облечеш|giymek için dokun|нажми, чтобы надеть
Zu wenig Münzen|Not enough coins|Prea puține monede|Твърде малко монети|Yetersiz altın|Мало монет
Grafik|Graphics|Grafică|Графика|Grafik|Графика
Schnell|Fast|Rapid|Бързо|Hızlı|Быстро
Schön|Pretty|Frumos|Красиво|Güzel|Красиво
Maus / Touch|Mouse / touch|Mouse / touch|Мишка / тъч|Fare / dokunma|Мышь / тач
Lautstärke|Volume|Volum|Сила на звука|Ses|Громкость
Sichtfeld|Field of view|Câmp vizual|Зрително поле|Görüş alanı|Поле зрения
⏸ Pause|⏸ Pause|⏸ Pauză|⏸ Пауза|⏸ Duraklat|⏸ Пауза
▶ Weiter|▶ Resume|▶ Continuă|▶ Продължи|▶ Devam|▶ Дальше
🏠 Hauptmenü|🏠 Main menu|🏠 Meniu principal|🏠 Главно меню|🏠 Ana menü|🏠 Главное меню
🎉 DU BIST WIEDER GROSS!|🎉 YOU'RE BIG AGAIN!|🎉 EȘTI DIN NOU MARE!|🎉 ОТНОВО СИ ГОЛЯМ!|🎉 YİNE BÜYÜKSÜN!|🎉 ТЫ СНОВА БОЛЬШОЙ!
🧍 Winzig weiterspielen|🧍 Keep playing tiny|🧍 Joacă în continuare mic|🧍 Играй още мъничък|🧍 Minik oynamaya devam|🧍 Играть дальше крошкой
Wohnzimmer|Living room|Sufragerie|Хол|Oturma odası|Гостиная
Küche|Kitchen|Bucătărie|Кухня|Mutfak|Кухня
Flur|Hallway|Hol|Коридор|Koridor|Коридор
Badezimmer|Bathroom|Baie|Баня|Banyo|Ванная
Garage|Garage|Garaj|Гараж|Garaj|Гараж
Kinderzimmer|Kids' room|Camera copiilor|Детска стая|Çocuk odası|Детская
Garten|Garden|Grădină|Градина|Bahçe|Сад
Keller|Cellar|Pivniță|Мазе|Bodrum|Подвал
Tag|Day|Ziua|Ден|Gün|День
hat dich gesehen! Versteck dich unter Möbeln!|has seen you! Hide under furniture!|te-a văzut! Ascunde-te sub mobilă!|те видя! Скрий се под мебелите!|seni gördü! Mobilyaların altına saklan!|тебя увидел! Прячься под мебель!
hat dich verloren|lost you|te-a pierdut|те изгуби|seni kaybetti|потерял тебя
Teil|Part|Piesa|Част|Parça|Часть
des Wachstums-Strahls|of the growth ray|a razei de creștere|от лъча за растеж|büyüme ışınının|луча роста
Figur gefunden|Figure found|Figurină găsită|Намерена фигурка|Figür bulundu|Фигурка найдена
eingesammelt|collected|adunat|събрано|toplandı|собрано
Kellerschlüssel gefunden!|Cellar key found!|Cheia pivniței găsită!|Ключът за мазето е намерен!|Bodrum anahtarı bulundu!|Ключ от подвала найден!
In der Schublade liegt etwas!|There's something in the drawer!|E ceva în sertar!|Има нещо в чекмеджето!|Çekmecede bir şey var!|В ящике что-то лежит!
HEISS! Bau eine Brücke darüber (Taste 1)!|HOT! Build a bridge over it (key 1)!|FIERBINTE! Pune un pod peste (tasta 1)!|ГОРЕЩО! Сложи мост отгоре (клавиш 1)!|SICAK! Üstüne köprü kur (tuş 1)!|ГОРЯЧО! Положи мост сверху (клавиша 1)!
Goldene Eichel|Golden acorn|Ghindă aurie|Златен жълъд|Altın palamut|Золотой жёлудь
Hier ist kein Platz.|No room here.|Nu e loc aici.|Няма място тук.|Burada yer yok.|Здесь нет места.
Kein Ziel in Reichweite|No target in range|Nicio țintă în rază|Няма цел в обхват|Menzilde hedef yok|Нет цели рядом
Kamera: Schulter|Camera: shoulder|Cameră: umăr|Камера: рамо|Kamera: omuz|Камера: плечо
Kamera: Weit|Camera: wide|Cameră: larg|Камера: широко|Kamera: geniş|Камера: дальняя
Kamera: Ego-Sicht|Camera: first person|Cameră: persoana întâi|Камера: от първо лице|Kamera: birinci şahıs|Камера: от первого лица`;
  const msgs = [[/^(\d+)\/(\d+) · /, ['$1/$2 · ', '$1/$2 · ', '$1/$2 · ', '$1/$2 · ', '$1/$2 · ']]];
  void msgs;
  const css = `.lk-root{background:linear-gradient(180deg,#5ab8ff 0%,#9fd8ff 55%,#e8c890 55%,#d8b070 100%);font-family:Fredoka,system-ui,sans-serif;flex-direction:column;padding:16px;transition:opacity .45s;color:#1b2440;overflow:hidden}
.lk-root.lk-out{opacity:0}
.lk-root::before{content:'';position:fixed;left:-5%;right:-5%;top:55%;height:6px;background:rgba(0,0,0,.12)}
.lk-root .lk-leg{position:fixed;bottom:0;width:7vw;height:45vh;background:#8a5a30;border-radius:6px 6px 0 0;box-shadow:inset -8px 0 0 rgba(0,0,0,.15)}
.lk-root .lk-top{position:fixed;left:2vw;bottom:45vh;width:36vw;height:5vh;background:#a0703e;border-radius:6px;box-shadow:0 8px 0 rgba(0,0,0,.12)}
.lk-root .lk-t{position:relative;font-weight:700;font-size:clamp(52px,13vw,120px);line-height:.85;color:#ffc93a;text-shadow:0 6px 0 #c4781a,0 12px 0 rgba(0,0,0,.18);letter-spacing:.02em}
.lk-root .lk-s{position:relative;font-weight:600;letter-spacing:.3em;color:#fff;background:#ff5a3c;padding:4px 14px;border-radius:10px;margin:14px 0 20px;min-height:26px;font-size:16px;box-shadow:0 4px 0 #b8301a}
.lk-root .lk-g{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,200px));gap:16px 14px}
.lk-root button{position:relative;font:700 20px Fredoka,sans-serif;color:#fff;border:0;border-radius:14px;padding:22px 10px 14px;cursor:pointer;box-shadow:0 7px 0 rgba(0,0,0,.25);transition:transform .12s}
.lk-root button::before,.lk-root button::after{content:'';position:absolute;top:-9px;width:28px;height:12px;border-radius:6px 6px 0 0;background:inherit;filter:brightness(1.12)}
.lk-root button::before{left:22%}.lk-root button::after{right:22%}
.lk-root button:hover,.lk-root button:focus-visible{transform:translateY(-4px);outline:none}
.lk-root button.lk-cur{outline:4px solid #fff;outline-offset:3px}
.lk-root .lk-mini{position:fixed;bottom:4vh;font-size:30px;animation:lkw 9s linear infinite}
@keyframes lkw{0%{left:-40px;transform:scaleX(1)}49%{left:100%;transform:scaleX(1)}50%{left:100%;transform:scaleX(-1)}100%{left:-40px;transform:scaleX(-1)}}
@media (max-width:640px){.lk-root .lk-g{grid-template-columns:repeat(2,minmax(0,1fr));width:100%}.lk-root .lk-leg,.lk-root .lk-top{display:none}}
@media (max-height:460px){.lk-root .lk-t{font-size:44px}.lk-root .lk-s{margin:6px 0 10px}.lk-root button{padding:12px 8px 8px;font-size:16px}}`;
  const HEAD = ['SPRACHE WÄHLEN', 'CHOOSE LANGUAGE', 'ALEGE LIMBA', 'ИЗБЕРИ ЕЗИК', 'DİL SEÇ', 'ВЫБЕРИ ЯЗЫК'];
  const COL = ['#ff5a3c', '#3a8ae8', '#2ab05a', '#ffb020', '#a05ae8', '#e83a8a'];
  window.LANG = LangKit.create({
    key: 'giantmode', data, css,
    render(root, LANGS, cur, choose) {
      root.insertAdjacentHTML('beforeend', '<div class="lk-top"></div><div class="lk-leg" style="left:4vw"></div><div class="lk-leg" style="left:29vw"></div><div class="lk-t">GIANT</div><div class="lk-s"></div><div class="lk-g"></div><div class="lk-mini">🚶</div>');
      const g = root.querySelector('.lk-g'), s = root.querySelector('.lk-s');
      let k = 0; s.textContent = HEAD[0]; const iv = setInterval(() => { if (!root.isConnected) return clearInterval(iv); k = (k + 1) % HEAD.length; s.textContent = HEAD[k]; }, 1300);
      LANGS.forEach(([id, name, flag], i) => { const b = document.createElement('button'); if (id === cur) b.className = 'lk-cur'; b.style.background = COL[i % COL.length]; b.textContent = flag + ' ' + name; b.onclick = () => choose(id); g.appendChild(b); });
    },
    button() { const b = document.createElement('button'); b.textContent = '🌍'; b.title = 'Sprache'; b.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:8px;z-index:30;font-size:20px;background:rgba(27,36,64,.75);border:0;border-radius:999px;width:44px;height:44px;color:#fff;cursor:pointer'; document.body.appendChild(b); return b; }
  });
})();
