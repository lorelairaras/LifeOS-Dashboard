/** Only ordinary web addresses may become links. A file from someone else could hold one that runs code. */
export const isWebLink = (address: string | undefined): address is string =>
  !!address && /^https?:\/\/[^\s/]/i.test(address)

export const WEB_LINK_ERROR = 'URL must start with http:// or https://'
