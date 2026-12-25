# iDEAL | Wero bij de maandelijkse donatie

## Wat ik heb gevonden

- De site vraagt bij een maandelijkse donatie al om kaart, iDEAL en automatische incasso.
- Stripe weigert dat nog steeds. Bij jouw laatste poging (02:20 uur) gaf Stripe deze melding terug: voor iDEAL bij een abonnement moet **SEPA automatische incasso** actief zijn, en die staat nog niet aan.
- Daardoor valt de betaalpagina terug op wat wel mag: kaart, Google Pay, Apple Pay en Link. Dat is precies wat je in je screenshot ziet.
- In je tweede screenshot staat **iDEAL | Wero** op "Ingeschakeld". Dat is goed, maar het is een andere regel dan de regel die Stripe mist. De regel **SEPA Direct Debit** (in het Nederlands: SEPA-incasso / automatische incasso) staat niet in beeld; die staat hoger in dezelfde lijst, in het blok met bankafschrijvingen.

Waarom dit nodig is: met iDEAL kun je maar één keer betalen. Voor de maanden daarna schrijft Stripe het bedrag af via automatische incasso. Zonder SEPA kan Stripe iDEAL dus niet aanbieden bij een maandelijkse donatie.

## Stappen

1. Jij: open in Stripe dezelfde lijst met betaalmethoden, zoek **SEPA Direct Debit** (SEPA-incasso) en zet die aan. Stripe kan daarbij om een akkoord op de incassovoorwaarden vragen.
2. Jij: kijk of er rechtsboven in Stripe "Testmodus" staat. De site rekent af met je echte (live) account, dus SEPA moet in de live-omgeving aanstaan.
3. Ik: daarna maak ik een proef-afrekening voor een maandelijkse donatie van €3, controleer ik of iDEAL | Wero en automatische incasso verschijnen, en verwijder ik de proef-donatie weer.
4. Ik: verschijnt iDEAL dan nog niet, dan lees ik de nieuwe melding van Stripe en pas ik de afrekening daarop aan.

## Technische details

- Aan de site hoeft niets te veranderen zolang Stripe na stap 1 de aanvraag accepteert; de terugval op alleen kaart verdwijnt dan vanzelf.
- De regel "Wero" (los, uitgeschakeld) is niet nodig; "iDEAL | Wero" is de juiste.
- Voor automatische incasso komt het geld pas na enkele dagen binnen. Zet bij de webhook in Stripe ook de gebeurtenis `checkout.session.async_payment_succeeded` aan, anders blijven die donaties in het dashboard op "in afwachting" staan.
