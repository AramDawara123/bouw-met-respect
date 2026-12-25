# Maandelijkse donatie: afwachten tot Stripe SEPA goedkeurt

## Wat er nu staat

- De site vraagt bij een maandelijkse donatie al kaart, iDEAL en automatische incasso.
- Stripe weigert iDEAL zolang **SEPA Direct Debit** niet goedgekeurd is; die staat op "In afwachting van goedkeuring".
- Daarom toont de betaalpagina nu alleen kaart, Google Pay, Apple Pay en Link.
- Aan de site is niets te slepen: de terugval op alleen kaart verdwijnt vanzelf zodra Stripe de goedkeuring geeft.

## Besloten

Er wordt nu niets aangepast. Ik wacht op jouw bericht.

## Wat je zelf kunt doen in de tussentijd

1. Klik in Stripe op het **i-icoontje** naast "In afwachting van goedkeuring" en kijk of Stripe nog iets van je nodig heeft.
2. Zet bij de webhook in Stripe de gebeurtenis `checkout.session.async_payment_succeeded` aan. Zonder die regel blijven donaties via automatische incasso in het dashboard op "in afwachting" staan, ook al is het geld binnen.
3. Eenmalige donaties met iDEAL werken gewoon door.

## Zodra SEPA op "Ingeschakeld" staat

1. Ik maak een proef-afrekening voor een maandelijkse donatie van €3.
2. Ik controleer of iDEAL | Wero en automatische incasso nu verschijnen.
3. Ik verwijder de proef-donatie weer.

Komt iDEAL dan nog niet in beeld, dan lees ik de nieuwe melding van Stripe en pas ik de afrekening daarop aan.
