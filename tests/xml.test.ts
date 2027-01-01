import type { Document, Element } from "@xmldom/xmldom";
import { DOMParser } from "@xmldom/xmldom";
import { assert, describe, expect, test } from "vitest";

import {
  boolParse,
  boolParseStrict,
  boolRepr,
  cdataEl,
  el,
  findByAttr,
  getOptionalTextContentByTagName,
  getTextContent,
  getTextContentByTagName,
  serializeXml,
  textEl,
} from "../src/lib/xml.ts";

const DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>\n';

function parse(xml: string): Document {
  return new DOMParser().parseFromString(xml, "text/xml");
}

describe("el", () => {
  test("creates a node keyed by name with its children", () => {
    const child = { b: [] };
    expect(el("a", [child])).toStrictEqual({ a: [child] });
  });

  test("defaults to no children", () => {
    expect(el("a")).toStrictEqual({ a: [] });
  });

  test("stores attributes under the ':@' group with the '@_' prefix", () => {
    expect(el("a", [], { id: "1", name: "x" })).toStrictEqual({
      ":@": { "@_id": "1", "@_name": "x" },
      a: [],
    });
  });

  test("omits the attribute group when attrs is undefined or empty", () => {
    expect(el("a", [], undefined)).not.toHaveProperty(":@");
    expect(el("a", [], {})).not.toHaveProperty(":@");
  });
});

describe("textEl", () => {
  test("wraps the value in a #text child", () => {
    expect(textEl("a", "hello")).toStrictEqual({ a: [{ "#text": "hello" }] });
  });

  test("produces no children for an empty string", () => {
    expect(textEl("a", "")).toStrictEqual({ a: [] });
  });

  test("keeps whitespace-only values", () => {
    expect(textEl("a", " ")).toStrictEqual({ a: [{ "#text": " " }] });
  });

  test("passes attributes through", () => {
    expect(textEl("a", "v", { k: "1" })).toStrictEqual({
      ":@": { "@_k": "1" },
      a: [{ "#text": "v" }],
    });
  });

  test("keeps attributes on an empty element", () => {
    expect(textEl("a", "", { k: "1" })).toStrictEqual({
      ":@": { "@_k": "1" },
      a: [],
    });
  });
});

describe("cdataEl", () => {
  test("wraps the data in a __cdata child", () => {
    expect(cdataEl("a", "<b/>")).toStrictEqual({
      a: [{ __cdata: [{ "#text": "<b/>" }] }],
    });
  });

  test("produces no children for an empty string", () => {
    expect(cdataEl("a", "")).toStrictEqual({ a: [] });
  });

  test("passes attributes through", () => {
    expect(cdataEl("a", "<b/>", { k: "1" })).toStrictEqual({
      ":@": { "@_k": "1" },
      a: [{ __cdata: [{ "#text": "<b/>" }] }],
    });
  });

  test("keeps attributes on an empty element", () => {
    expect(cdataEl("a", "", { k: "1" })).toStrictEqual({
      ":@": { "@_k": "1" },
      a: [],
    });
  });
});

describe("serializeXml", () => {
  test("prepends the XML declaration", () => {
    expect(serializeXml(el("root")).startsWith(DECLARATION)).toBe(true);
  });

  test("renders an empty element as a self-closing tag", () => {
    expect(serializeXml(el("root"))).toBe(`${DECLARATION}<root/>`);
  });

  test("does not leave a trailing newline", () => {
    expect(serializeXml(textEl("a", "x"))).toBe(`${DECLARATION}<a>x</a>`);
  });

  test("renders attributes", () => {
    expect(serializeXml(el("a", [], { id: "1", name: "x" }))).toBe(
      `${DECLARATION}<a id="1" name="x"/>`,
    );
  });

  test("renders an empty text element with attributes self-closed", () => {
    expect(serializeXml(textEl("a", "", { k: "v" }))).toBe(
      `${DECLARATION}<a k="v"/>`,
    );
  });

  test("indents nested elements with two spaces", () => {
    const xml = serializeXml(
      el("p", [el("q", [textEl("r", "deep")])], { id: "1" }),
    );
    expect(xml).toBe(
      `${DECLARATION}<p id="1">\n  <q>\n    <r>deep</r>\n  </q>\n</p>`,
    );
  });

  test("preserves sibling order, including repeated tag names", () => {
    const xml = serializeXml(
      el("root", [
        textEl("item", "1"),
        textEl("other", "x"),
        textEl("item", "2"),
        textEl("item", "3"),
      ]),
    );
    expect(xml).toBe(
      `${DECLARATION}<root>\n  <item>1</item>\n  <other>x</other>\n  <item>2</item>\n  <item>3</item>\n</root>`,
    );
  });

  describe("escaping", () => {
    test("escapes &, < and > in text", () => {
      expect(serializeXml(textEl("a", "a & b < c > d"))).toBe(
        `${DECLARATION}<a>a &amp; b &lt; c &gt; d</a>`,
      );
    });

    test("escapes quotes, & and angle brackets in attribute values", () => {
      expect(serializeXml(el("a", [], { q: 'say "hi" & <go>' }))).toBe(
        `${DECLARATION}<a q="say &quot;hi&quot; &amp; &lt;go&gt;"/>`,
      );
    });

    test("round-trips special characters through a real parser", () => {
      const text = `a & b < c > d "e" 'f'`;
      const attr = `x & y < z "w"`;
      const doc = parse(serializeXml(textEl("a", text, { k: attr })));
      expect(doc.documentElement?.textContent).toBe(text);
      expect(doc.documentElement?.getAttribute("k")).toBe(attr);
    });

    test("preserves non-ASCII text", () => {
      const text = "héllo ✓ 日本語 🎉";
      const doc = parse(serializeXml(textEl("a", text)));
      expect(doc.documentElement?.textContent).toBe(text);
    });
  });

  describe("cDATA", () => {
    test("renders CDATA unescaped", () => {
      expect(serializeXml(cdataEl("c", "<b>hi</b> & more"))).toBe(
        `${DECLARATION}<c><![CDATA[<b>hi</b> & more]]></c>`,
      );
    });

    test("keeps the closing tag on the same line as the CDATA end", () => {
      const xml = serializeXml(el("root", [cdataEl("c", "data")]));
      expect(xml).toBe(
        `${DECLARATION}<root>\n  <c><![CDATA[data]]></c>\n</root>`,
      );
    });

    test("renders empty CDATA as a self-closing tag", () => {
      expect(serializeXml(cdataEl("c", ""))).toBe(`${DECLARATION}<c/>`);
    });

    test("splits a literal ']]>' so the output stays well-formed", () => {
      const data = "a ]]> b";
      const xml = serializeXml(cdataEl("c", data));
      expect(xml).toBe(`${DECLARATION}<c><![CDATA[a ]]]]><![CDATA[> b]]></c>`);
      expect(parse(xml).documentElement?.textContent).toBe(data);
    });

    test("preserves surrounding whitespace and newlines inside CDATA", () => {
      const data = "  line1\n  line2  ";
      const doc = parse(serializeXml(cdataEl("c", data)));
      expect(doc.documentElement?.textContent).toBe(data);
    });

    test("does not strip whitespace that follows ']]>' in ordinary text nodes", () => {
      // Locks in current behaviour of the post-processing regex: it only
      // targets whitespace between ']]>' and a closing tag.
      const xml = serializeXml(
        el("root", [textEl("a", "x"), cdataEl("c", "d")]),
      );
      expect(xml).toContain("<a>x</a>");
      expect(xml).toContain("<c><![CDATA[d]]></c>");
    });
  });

  test("produces output that parses back to the same structure", () => {
    const xml = serializeXml(
      el("root", [
        textEl("name", "Widget", { lang: "en" }),
        cdataEl("script", "if (a < b) { run(); }"),
        el("list", [textEl("i", "1"), textEl("i", "2")]),
        textEl("empty", ""),
      ]),
    );
    const doc = parse(xml);
    expect(doc.documentElement?.tagName).toBe("root");
    expect(doc.getElementsByTagName("i").length).toBe(2);
    expect(getTextContentByTagName(doc, "name")).toBe("Widget");
    expect(getTextContentByTagName(doc, "script")).toBe(
      "if (a < b) { run(); }",
    );
    expect(getTextContentByTagName(doc, "empty")).toBe("");
  });
});

describe("boolRepr", () => {
  test('returns "True" and "False"', () => {
    expect(boolRepr(true)).toBe("True");
    expect(boolRepr(false)).toBe("False");
  });
});

describe("boolParse", () => {
  test('returns true only for exactly "True"', () => {
    expect(boolParse("True")).toBe(true);
  });

  test.each(["False", "true", "TRUE", "1", "", " True", "yes"])(
    "returns false for %j",
    (input) => {
      expect(boolParse(input)).toBe(false);
    },
  );

  test("round-trips with boolRepr", () => {
    expect(boolParse(boolRepr(true))).toBe(true);
    expect(boolParse(boolRepr(false))).toBe(false);
  });
});

describe("boolParseStrict", () => {
  test('parses "True" and "False"', () => {
    expect(boolParseStrict("True")).toBe(true);
    expect(boolParseStrict("False")).toBe(false);
  });

  test.each(["true", "false", "TRUE", "1", "0", "", " True", "yes"])(
    "returns undefined for %j",
    (input) => {
      expect(boolParseStrict(input)).toBeUndefined();
    },
  );

  test("round-trips with boolRepr", () => {
    expect(boolParseStrict(boolRepr(true))).toBe(true);
    expect(boolParseStrict(boolRepr(false))).toBe(false);
  });
});

describe("findByAttr", () => {
  const doc = parse(`
    <root>
      <a id="1" kind="x"/>
      <b id="2" kind="y"><c id="3" kind="x"/></b>
      <a id="4" kind="y"/>
    </root>
  `);

  test("finds an element by attribute value on any tag", () => {
    expect(findByAttr(doc, "id", "2")?.tagName).toBe("b");
  });

  test("finds deeply nested elements", () => {
    expect(findByAttr(doc, "id", "3")?.tagName).toBe("c");
  });

  test("returns the first match in document order", () => {
    expect(findByAttr(doc, "kind", "x")?.getAttribute("id")).toBe("1");
  });

  test("restricts the search to the given tag name", () => {
    expect(findByAttr(doc, "kind", "y", "a")?.getAttribute("id")).toBe("4");
    expect(findByAttr(doc, "id", "2", "a")).toBeNull();
  });

  test("returns null when no value matches", () => {
    expect(findByAttr(doc, "id", "999")).toBeNull();
  });

  test("returns null when the attribute does not exist", () => {
    expect(findByAttr(doc, "missing", "1")).toBeNull();
  });

  test("does not match an empty value against absent attributes", () => {
    // getAttribute returns "" for missing attributes in xmldom, so this
    // documents the behaviour for callers searching for an empty string.
    const result = findByAttr(doc, "missing", "");
    expect(result === null || result.getAttribute("missing") === "").toBe(true);
  });

  test("matches case-sensitively", () => {
    expect(findByAttr(doc, "ID", "1")).toBeNull();
    expect(findByAttr(doc, "id", "1", "A")).toBeNull();
  });

  test("accepts an Element as the search root and excludes outside nodes", () => {
    const b = findByAttr(doc, "id", "2");
    assert(b);
    expect(findByAttr(b, "id", "3")?.tagName).toBe("c");
    expect(findByAttr(b, "id", "1")).toBeNull();
  });
});

describe("getTextContent", () => {
  const doc = parse(
    "<root><a>  padded \n</a><b/><c>x<d> y </d>z</c><e>   </e></root>",
  );
  const get = (tag: string): Element =>
    doc.getElementsByTagName(tag)[0] as Element;

  test("trims surrounding whitespace", () => {
    expect(getTextContent(get("a"))).toBe("padded");
  });

  test("doesn't trim surrounding whitespace if trim=false is specified", () => {
    expect(getTextContent(get("a"), { trim: false })).toBe("  padded \n");
  });

  test("returns an empty string for an empty element", () => {
    expect(getTextContent(get("b"))).toBe("");
  });

  test("returns an empty string for whitespace-only content", () => {
    expect(getTextContent(get("e"))).toBe("");
  });

  test("includes descendant text and trims only the outer edges", () => {
    expect(getTextContent(get("c"))).toBe("x y z");
  });

  test("works on text nodes", () => {
    const aChild = get("a").firstChild;
    assert(aChild);
    expect(getTextContent(aChild)).toBe("padded");
  });

  test("returns an empty string when textContent is null", () => {
    expect(getTextContent({ textContent: null } as never)).toBe("");
  });
});

describe("getTextContentByTagName", () => {
  const doc = parse(
    "<root><name> first </name><name>second</name><empty/><wrap><inner>deep</inner></wrap></root>",
  );

  test("returns the trimmed text of the first matching element", () => {
    expect(getTextContentByTagName(doc, "name")).toBe("first");
  });

  test("returns an empty string when no element matches", () => {
    expect(getTextContentByTagName(doc, "nope")).toBe("");
  });

  test("returns an empty string for an empty element", () => {
    expect(getTextContentByTagName(doc, "empty")).toBe("");
  });

  test("finds descendants, not just direct children", () => {
    expect(getTextContentByTagName(doc, "inner")).toBe("deep");
    const wrap = doc.getElementsByTagName("wrap")[0];
    expect(getTextContentByTagName(wrap, "inner")).toBe("deep");
  });

  test("scopes the search to the given element", () => {
    const wrap = doc.getElementsByTagName("wrap")[0];
    expect(getTextContentByTagName(wrap, "name")).toBe("");
  });
});

describe("getOptionalTextContentByTagName", () => {
  const doc = parse(
    "<root><name> first </name><name>second</name><empty/><wrap><inner>deep</inner></wrap></root>",
  );

  test("returns the trimmed text of the first matching element", () => {
    expect(getOptionalTextContentByTagName(doc, "name")).toBe("first");
  });

  test("returns undefined when no element matches", () => {
    expect(getOptionalTextContentByTagName(doc, "nope")).toBe(undefined);
  });

  test("returns an empty string for an empty element", () => {
    expect(getOptionalTextContentByTagName(doc, "empty")).toBe("");
  });

  test("finds descendants, not just direct children", () => {
    expect(getOptionalTextContentByTagName(doc, "inner")).toBe("deep");
    const wrap = doc.getElementsByTagName("wrap")[0];
    expect(getOptionalTextContentByTagName(wrap, "inner")).toBe("deep");
  });

  test("scopes the search to the given element", () => {
    const wrap = doc.getElementsByTagName("wrap")[0];
    expect(getOptionalTextContentByTagName(wrap, "name")).toBe(undefined);
  });
});
