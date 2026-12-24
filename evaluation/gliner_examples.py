"""Small synthetic checks for cell-level flags, not clinical validation.

After preparing the model, run python -m evaluation.gliner_examples.
Every positive cell contains a fictional name and a location. Controls
contain neither. No examples are taken from patient records.
"""
from daims_gliner import categories

CASES = {
    "ar": (
        "موعد مريم عبد الله في عمّان يوم الخميس.",
        "وصل يوسف إبراهيم من جدة صباح اليوم.",
        "تم قياس ضغط الدم مرتين.",
        "لم يذكر المريض أي حساسية.",
    ),
    "fa": (
        "نوبت نرگس حسینی در تبریز برای فردا ثبت شد.",
        "رضا اکبری از مشهد مراجعه کرد.",
        "فشار خون در محدوده طبیعی است.",
        "بیمار سابقه حساسیت ندارد.",
    ),
    "hi": (
        "निशा वर्मा की जाँच भोपाल में हुई।",
        "मोहन सिंह पुणे से आए हैं।",
        "रक्तचाप सामान्य है।",
        "मरीज को कोई एलर्जी नहीं है।",
    ),
    "en": (
        "Referral for Elisa Barton, previously resident in Toronto.",
        "Samir Patel attended a follow-up visit in Manchester.",
        "Oxygen saturation was recorded on admission.",
        "The participant reported no allergies.",
    ),
    "da": (
        "Henvisningen gælder Mette Nielsen fra Aarhus.",
        "Peter Jensen blev undersøgt i Odense.",
        "Blodtrykket blev målt ved ankomsten.",
        "Patienten har ingen kendte allergier.",
    ),
}


def main():
    for code, (first, second, *controls) in CASES.items():
        flags = [categories(text) for text in (first, second)]
        print(code, "both types flagged", sum(len(f) == 2 for f in flags),
              "of 2, controls flagged", sum(bool(categories(t)) for t in controls), "of 2")


if __name__ == "__main__":
    main()
