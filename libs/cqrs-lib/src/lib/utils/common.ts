
export function getFirstCamelPart(cls: {new(): any}) {
  return cls.name.match(/^[A-Z][a-z]*/)?.[0] ?? "";
}



