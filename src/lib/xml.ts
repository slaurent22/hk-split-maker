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

/**
 * fast-xml-builder indents CDATA sections it emits, which would put
 * whitespace inside <Icon>. Instead, CDATA payloads are swapped for inert
 * placeholder text while building and spliced back in as raw CDATA afterwards.
 */
export class CdataStore {
  private readonly values: Array<string> = [];

  /** Returns the text to put in the tree in place of the CDATA section. */
  add(data: string): string {
    this.values.push(data);
    return `__CDATA_PLACEHOLDER_${this.values.length - 1}__`;
  }

  apply(xmlStr: string): string {
    return xmlStr.replace(
      /__CDATA_PLACEHOLDER_(?<index>\d+)__/gu,
      (match, index: string) => {
        const data = this.values[Number(index)];
        if (data === undefined) {
          return match;
        }
        return `<![CDATA[${data.replace(/\]\]>/gu, "]]]]><![CDATA[>")}]]>`;
      },
    );
  }
}

export function serializeXml(root: XmlNode, cdata: CdataStore): string {
  const builder = new XMLBuilder({
    attributeNamePrefix: ATTR_PREFIX,
    format: true,
    ignoreAttributes: false,
    indentBy: "  ",
    preserveOrder: true,
    suppressEmptyNode: true,
    textNodeName: TEXT_KEY,
  });
  const body = (builder.build([root]) as string).trim();
  return `<?xml version="1.0" encoding="UTF-8"?>\n${cdata.apply(body)}`;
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
