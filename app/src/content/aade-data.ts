/* News shown on the site, plus the date of the last official check.
   On GitHub, scripts/check-aade.mjs updates this file every Monday and Thursday. You can also edit it by hand. */
export const AADE_DATA: { checkedAt: string; notices: { date: string; title: string; url?: string; source?: string }[] } = {
  "checkedAt": "2026-12-04T06:43:17Z",
  "notices": [
    {
      "date": "2026-12-01",
      "title": "Ενημέρωση για τα τέλη κυκλοφορίας των ρυμουλκούμενων οχημάτων",
      "url": "https://www.aade.gr/deltia-typoy-anakoinoseis/deltio-typoy-01122026-1",
      "source": "aade.gr"
    },
    {
      "date": "2026-11-23",
      "title": "Νέα ψηφιακή διαδικασία για την προσωρινή εισαγωγή οχημάτων με ξένες πινακίδες",
      "url": "https://www.aade.gr/deltia-typoy-anakoinoseis/deltio-typoy-23112026",
      "source": "aade.gr"
    },
    {
      "date": "2026-11-02",
      "title": "Αναρτήθηκαν τα ειδοποιητήρια των τελών κυκλοφορίας 2027 στο myCAR",
      "url": "https://www.larissanet.gr/2026/11/02/teli-kykloforias-2027-anartithikan-ta-eidopoiitiria-sto-mycar/",
      "source": "larissanet.gr"
    },
    {
      "date": "2026-11-02",
      "title": "Προθεσμία πληρωμής 31/12/2026, χωρίς παράταση. Ίδια προθεσμία για δήλωση ακινησίας.",
      "url": "https://www.financialreport.gr/teli-kykloforias-2027-poioi-plironoun-kai-posa-poies-oi-nees-prothesmies-kai-ta-prostima/",
      "source": "financialreport.gr"
    }
  ]
};
