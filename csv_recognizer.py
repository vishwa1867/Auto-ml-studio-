import sys
import json
import pandas as pd
import spacy

nlp = spacy.load("en_core_web_sm")

def extract_entities_from_csv(file_path):
    df = pd.read_csv(file_path)
    entities = {"names": [], "dates": [], "addresses": []}

    text = " ".join(df.astype(str).apply(lambda x: " ".join(x), axis=1))
    doc = nlp(text)
    for ent in doc.ents:
        if ent.label_ == "PERSON":
            entities["names"].append(ent.text)
        elif ent.label_ in ["DATE"]:
            entities["dates"].append(ent.text)
        elif ent.label_ in ["GPE", "LOC"]:
            entities["addresses"].append(ent.text)

    return {"columns": list(df.columns), "preview": df.head(5).to_dict(), "entities": entities}

if __name__ == "__main__":
    file_path = sys.argv[1]
    result = extract_entities_from_csv(file_path)
    print(json.dumps(result))  # Send JSON back to Node
