extends: yes

## A column set that works
| Column | Example | Note |
|---|---|---|
| Room number | 07 | Your reference, not the hotel's |
| Room type | Twin | Twin, double, single, triple |
| Surname and given name | Rao, Meera | Exactly as in passport |
| Sharing with | Room 07 | Both rows carry the same number |
| Nights | 14 to 17 May | Only if different |
| Requirement | Vegetarian; ground floor | Operational need, not diagnosis |
| Billing | Extras to guest | Decides who pays |

## Version control in practice
Name files with date and version, such as "Rao group rooming v3 2027-03-02". At the top, list what changed since v2 in plain sentences: "Room 12 cancelled; Mr Shah moves to single." Send the change note in the message body so nobody has to compare spreadsheets.

## The reconciliation that catches errors
Before release, check that every traveller appears once, every room's occupancy matches its type, the totals match the hotel contract and the dates match the flights. Sort by surname to spot duplicates, then by room number to spot orphans.

## Questions hotels will ask
How many arrive together and when? Do any need connecting rooms? Is luggage porterage required? Who settles incidentals? Answer these with the list rather than after it.

## When the hotel cannot meet the list
Agree an order of priority: access needs first, then family groupings, then bed preference. Tell affected travellers before arrival, not at the desk.

## After departure
Delete or archive the list according to your retention rule. Old rooming lists in shared inboxes are a common source of data exposure.
