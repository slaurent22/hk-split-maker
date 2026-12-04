import type { Document, Element, Node } from "@xmldom/xmldom";
import XMLBuilder from "fast-xml-builder";

export type XmlAttributes = Record<string, string>;
export type XmlNode = Record<
  string,
  Array<XmlNode> | string | XmlAttributes | undefined
>;

const ATTR_PREFIX = "@_";
const ATTR_GROUP_KEY = ":@";
const TEXT_KEY = "#text";
const CDATA_KEY = "__cdata";

export function findByAttr(
  root: Element | Document,
  attr: string,
  value: string,
  tag = "*",
): Element | null {
  const all = root.getElementsByTagName(tag);
  // LiveNodeList<Element> might walk the list on every .length read, so cache it
  const length = all.length;
  for (let i = 0; i < length; i++) {
    const element = all.item(i);
    if (element?.getAttribute(attr) === value) {
      return element;
    }
  }
  return null;
}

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

export function cdataEl(
  name: string,
  data: string,
  attrs?: XmlAttributes,
): XmlNode {
  return el(
    name,
    data === "" ? [] : [{ [CDATA_KEY]: [{ [TEXT_KEY]: data }] }],
    attrs,
  );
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

export function boolParse(str: string): boolean {
  return boolParseStrict(str) ?? false;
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

export function getTextContent(
  element: Element | Node,
  { trim = true }: { trim?: boolean } = {},
): string {
  const text = element.textContent ?? "";
  return trim ? text.trim() : text;
}

export function getOptionalTextContentByTagName(
  element: Element | Document,
  tagName: string,
): string | undefined {
  const found = element.getElementsByTagName(tagName)[0];
  return found ? getTextContent(found) : undefined;
}

export function getTextContentByTagName(
  element: Element | Document,
  tagName: string,
): string {
  return getOptionalTextContentByTagName(element, tagName) ?? "";
}
