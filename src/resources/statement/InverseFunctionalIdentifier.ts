import { Account } from "./Account";

interface MboxIdentifier {
  mbox: string;
  mbox_sha1sum?: never;
  account?: never;
  openid?: never;
}

interface MboxSha1sumIdentifier {
  mbox?: never;
  mbox_sha1sum: string;
  account?: never;
  openid?: never;
}

interface AccountIdentifier {
  mbox?: never;
  mbox_sha1sum?: never;
  account: Account;
  openid?: never;
}

interface OpenIdIdentifier {
  mbox?: never;
  mbox_sha1sum?: never;
  account?: never;
  openid: string;
}

/**
 * An Inverse Functional Identifier (IFI). Agents and Identified Groups MUST
 * include exactly one of `mbox`, `mbox_sha1sum`, `account` or `openid`.
 */
export type InverseFunctionalIdentifier =
  MboxIdentifier | MboxSha1sumIdentifier | AccountIdentifier | OpenIdIdentifier;
