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

export function findByAttr(
  root: Element | Document | undefined,
  attr: string,
  value: string,
  tag = "*",
): Element | null {
  if (!root) {
    return null;
  }
  const all = root.getElementsByTagName(tag);
  for (const element of all) {
    if (element?.getAttribute(attr) === value) {
      return element;
    }
  }
  return null;
}

/**
 * Builds an element node in fast-xml-builder's "preserve order" format, which
 * is what `serializeXml` feeds to the builder.
 *
 * - The element is `{ [name]: children }`, where `children` is an ordered
 *   array of nodes. Order is preserved, so repeated tag names are fine.
 * - Attributes live in a sibling `":@"` key on the same node, with each
 *   attribute name prefixed by `"@_"`. The group is omitted when `attrs` is
 *   undefined or empty.
 * - Attribute values are used as given. Callers must stringify them first
 *   (e.g. `boolRepr(flag)` for booleans).
 *
 * @example
 * el("list", [textEl("b", "1"), textEl("a", "2")], { id: "x" });
 * // {
 * //   list: [{ b: [{ "#text": "1" }] }, { a: [{ "#text": "2" }] }],
 * //   ":@": { "@_id": "x" },
 * // }
 */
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
  element: Element | Node | undefined,
  { trim = true }: { trim?: boolean } = {},
): string {
  if (!element) {
    return "";
  }
  const text = element.textContent ?? "";
  return trim ? text.trim() : text;
}

export function getOptionalTextContentByTagName(
  element: Element | Document | undefined,
  tagName: string,
): string | undefined {
  if (!element) {
    return undefined;
  }
  const found = element.getElementsByTagName(tagName)[0];
  return found ? getTextContent(found) : undefined;
}

export function getTextContentByTagName(
  element: Element | Document | undefined,
  tagName: string,
): string {
  return getOptionalTextContentByTagName(element, tagName) ?? "";
}
