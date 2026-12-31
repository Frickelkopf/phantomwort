// Wortliste. Eigene Wörter einfach anhängen (höchstens 12 Buchstaben, damit sie aufs Handy passen).
// Wichtig: iPad und Handys brauchen dieselbe Liste, also nach einer Änderung alle neu laden.
const WORTE=`Anker Ampel Absatz Akte Alarm Ameise Amsel Angel Antenne Apfel Asche Ast Atlas Aufzug Auge Ausflug Automat Axt
Backofen Bad Bagger Balken Ballett Balkon Banane Band Bank Bär Bart Batterie Bauer Baum Becken Berg Besen Bett Beutel Biber Bier Bild Birne Blase Blatt Blei Blitz Block Blüte Boden Bogen Bohne Bombe Boot Boxer Brand Brause Bremse Brett Brief Brille Brot Bruch Brücke Brunnen Brust Buch Bucht Bühne Bürste Bulle Burg Bus Butter
Cent Chef Chor Clown Computer Creme
Dach Dackel Dampf Daumen Decke Deckel Diamant Dieb Diele Dom Donner Dorf Dose Drache Draht Dreck Druck Dschungel Dünger Dusche
Ebbe Ecke Ehe Ei Eiche Eimer Eis Eisen Elefant Elster Ende Engel Ente Erbse Erde Esel Essig Eule Euro
Fabrik Fackel Faden Fahne Fahrrad Falle Falte Farbe Fass Faust Feder Fee Feile Feld Fell Fenster Fest Feuer Fichte Fieber Figur Film Finger Fisch Flasche Fleck Fliege Fliese Floh Flosse Flöte Flügel Flur Fluss Flut Form Foto Frosch Frost Fuchs Funke Futter
Gabel Galgen Gang Gans Garten Gas Gast Gebiss Geige Geist Geld Gericht Gewicht Gewitter Gift Gipfel Gitarre Gitter Glas Glocke Glück Gold Golf Graben Gras Grenze Griff Grill Grube Gürtel Gurke
Haar Hafen Hahn Hai Haken Halle Hals Hammer Hand Harfe Hase Haube Haufen Haut Hebel Hecht Hecke Heft Heide Heimat Held Helm Hemd Henkel Herbst Herd Herz Heu Hexe Himmel Hirsch Hirte Höhle Hof Holz Honig Horn Hose Hotel Huf Hügel Huhn Hund Hupe Hut
Igel Insel Internet
Jacke Jagd Jahr Jäger Joker Jubel Jury
Kabel Käfer Käfig Kaffee Kaiser Kakao Kaktus Kalb Kalk Kamel Kamera Kamin Kamm Kanal Kanne Kante Kapelle Kapitän Kappe Karotte Karte Käse Kasse Kasten Kater Katze Keks Keller Kerze Kessel Kette Kiefer Kiesel Kino Kiosk Kirsche Kissen Kiste Klammer Klavier Kleber Kleid Klinge Klinik Klopfer Kloster Knete Knie Knochen Knopf Knoten Koch Koffer Kohl Kohle Komet Kopf Korb Korken Korn Kragen Kran Kranz Kreide Kreis Kreuz Krimi Krone Kröte Krug Kuchen Küche Kugel Kuh Kühler Kur Kurve Küste
Labor Lache Lachs Lager Lampe Land Laser Laster Laterne Laub Lauf Laus Lava Leder Lehrer Leine Leiter Lerche Licht Liebe Liege Linse Lippe Liste Löffel Loch Locke Lösung Löwe Luft Lupe
Magen Magnet Mandel Mantel Märchen Mark Marke Markt Maske Mast Matrose Matte Mauer Maus Meer Mehl Messe Messer Metall Milch Mine Mond Moor Moos Motor Möwe Mücke Mühle Müll Münze Mund Muschel Musik Muskel Mutter
Nabel Nacht Nacken Nadel Nagel Narbe Nase Nebel Nelke Nerv Netz Niete Note Nudel Nuss
Oase Ofen Ohr Öl Oma Oper Orden Orgel Otter
Paket Palme Panne Panzer Papier Park Party Pass Paste Pause Pedal Pech Perle Pfanne Pfau Pfeffer Pfeife Pfeil Pferd Pflaster Pfote Pilot Pilz Pinsel Pirat Pistole Plakat Planet Platte Platz Pokal Pol Polizei Pony Post Preis Presse Prinz Pudel Puder Puls Pult Pumpe Punkt Puppe Pyramide
Qualle Quark Quelle Quittung
Rabe Rad Radio Rahmen Rakete Rasen Rätsel Rauch Raupe Raum Regal Regen Reifen Reihe Reis Rennen Rente Ritter Robbe Roboter Rock Rohr Rolle Rose Rost Rücken Rübe Ruder Ruine Rutsche
Saal Säge Sahne Salat Salz Samt Sand Sarg Satz Sauna Schach Schaf Schale Schalter Schatten Schatz Schauer Schaum Scheibe Schein Schere Schiene Schiff Schild Schimmel Schirm Schlaf Schlager Schlange Schleife Schleuse Schloss Schlüssel Schmied Schnabel Schnalle Schnecke Schnee Schnur Schokolade Schrank Schraube Schritt Schuh Schule Schulter Schuppen Schuss Schwamm Schwan Schwein Schwert See Segel Seife Seil Sekt Senf Sessel Sieb Siegel Silber Sirene Skelett Socke Sofa Sohle Sommer Sonne Spaten Speck Speiche Spiegel Spinne Spitze Sprung Spule Stadion Stall Stamm Star Station Staub Stein Stempel Stern Steuer Stich Stiefel Stift Stimme Stock Stoff Storch Strand Strauß Strecke Streich Strom Strudel Stuhl Sturm Sumpf Suppe
Tablett Tacho Tafel Takt Tank Tanne Tanz Tasche Tasse Taste Taube Taucher Taufe Teich Teig Teller Tempel Tennis Teppich Teufel Theater Tiger Tinte Tisch Titel Toast Tonne Topf Tor Torte Traktor Traum Treppe Trommel Tropfen Truhe Tube Tuch Tunnel Turm Tür
Uhr Ufer Umschlag Unfall Uniform Urlaub
Vampir Vase Verband Verkehr Vogel Vorhang Vulkan
Waage Wachs Waffel Wagen Wald Wal Walze Wand Wanne Warze Wasser Watte Wecker Weide Wein Welle Wende Werkzeug Weste Wette Wetter Wiege Wiese Wind Windel Winter Wolf Wolke Wolle Wunde Wurf Würfel Wurm Wurst Wurzel Wüste
Zahn Zange Zaun Zebra Zeh Zeiger Zelle Zelt Zeugnis Ziege Ziel Zimt Zirkel Zirkus Zitrone Zopf Zucker Zug Zunge Zwerg Zwiebel Zwilling Zylinder`.split(/\s+/);
