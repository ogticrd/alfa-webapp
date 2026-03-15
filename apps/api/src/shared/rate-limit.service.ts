import { Injectable } from '@nestjs/common';

@Injectable()
export class RateLimitService {
  private readonly buckets = new Map<string, number[]>();

  consume(key: string, max: number, windowMs: number): boolean {
    const now = Date.now();
    const active = (this.buckets.get(key) ?? []).filter(
      (timestamp) => now - timestamp < windowMs,
    );

    if (active.length >= max) {
      this.buckets.set(key, active);
      return false;
    }

    active.push(now);
    this.buckets.set(key, active);
    return true;
  }

  reset() {
    this.buckets.clear();
  }
}
