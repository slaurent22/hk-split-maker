import type { Document, Element, Node } from "@xmldom/xmldom";
import XMLBuilder from "fast-xml-builder";

export function findByAttr(
  root: Element | Document,
  attr: string,
  value: string,
  tag = "*",
): Element | null {
  const all = root.getElementsByTagName(tag);
  for (let i = 0; i < all.length; i++) {
    const element = all.item(i);
    if (element && element.getAttribute(attr) === value) {
      return element;
    }
  }
  return null;
}

export type XmlAttributes = Record<string, string>;
export type XmlNode = Record<string, unknown>;

const ATTR_PREFIX = "@_";
const ATTR_GROUP_KEY = ":@";
const TEXT_KEY = "#text";
const CDATA_KEY = "__cdata";

export function el(
  name: string,
  children: Array<XmlNode> = [],
  attrs?: XmlAttributes,
): XmlNode {
  const node: XmlNode = { [name]: children };
  if (attrs && Object.keys(attrs).length > 0) {
    node[ATTR_GROUP_KEY] = Object.fromEntries(
      Object.entries(attrs).map(([key, value]) => [
        `${ATTR_PREFIX}${key}`,
        value,
      ]),
    );
  }
  return node;
}

/** An element containing only text. An empty string produces an empty tag. */
export function textEl(
  name: string,
  value: string,
  attrs?: XmlAttributes,
): XmlNode {
  return el(name, value === "" ? [] : [{ [TEXT_KEY]: value }], attrs);
}

/** An element containing a CDATA section. An empty string produces an empty tag. */
export function cdataEl(name: string, data: string): XmlNode {
  return el(name, data === "" ? [] : [{ [CDATA_KEY]: [{ [TEXT_KEY]: data }] }]);
}

export function serializeXml(root: XmlNode): string {
  const builder = new XMLBuilder({
    attributeNamePrefix: ATTR_PREFIX,
    cdataPropName: CDATA_KEY,
    format: true,
    ignoreAttributes: false,
    indentBy: "  ",
    preserveOrder: true,
    suppressEmptyNode: true,
    textNodeName: TEXT_KEY,
  });
  const body = (builder.build([root]) as string)
    .trim()
    // the builder indents the closing tag onto its own line after CDATA
    .replace(/(?<end>\]\]>)\s+(?=<\/)/gu, "$<end>");
  return `<?xml version="1.0" encoding="UTF-8"?>\n${body}`;
}

export function boolRepr(bool: boolean): "True" | "False" {
  return bool ? "True" : "False";
}

export function boolParse(boolStr: string): boolean {
  return boolStr === "True";
}

export function boolParseStrict(boolStr: string): boolean | undefined {
  switch (boolStr) {
    case "True":
      return true;
    case "False":
      return false;
    default:
      return;
  }
}

export function getTextContent(element: Element | Node): string {
  return element.textContent?.trim() ?? "";
}

export function getTextContentByTagName(
  element: Element | Document,
  tagName: string,
): string {
  const elementByTagName = element.getElementsByTagName(tagName)[0];
  return elementByTagName ? getTextContent(elementByTagName) : "";
}
