// The result of 1 attack, in plain words, with the checks that the test asserts.
export interface CopyLine {
  copy: string;
  did: string;
}

export interface AttackResult {
  no: number;
  title: string;
  tried: string;
  copies: CopyLine[];
  checks: { what: string; ok: boolean }[];
  ok: boolean;
}

export class Report {
  private lines: CopyLine[] = [];
  private checks: { what: string; ok: boolean }[] = [];
  constructor(readonly no: number, readonly title: string, readonly tried: string) {}

  /** What 1 copy did, in plain words. */
  copy(name: string, did: string): void {
    this.lines.push({ copy: name, did });
  }

  /** A check the test asserts. */
  check(what: string, ok: boolean): boolean {
    this.checks.push({ what, ok });
    return ok;
  }

  done(): AttackResult {
    return {
      no: this.no,
      title: this.title,
      tried: this.tried,
      copies: this.lines,
      checks: this.checks,
      ok: this.checks.length > 0 && this.checks.every((c) => c.ok),
    };
  }
}
