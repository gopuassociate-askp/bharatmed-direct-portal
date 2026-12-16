"""Idempotent seed: `cd backend && python seed.py [--force]`."""

import asyncio
import sys

from lib.db import ensure_indexes
from lib.seeding import seed


async def main():
    n = await seed(force="--force" in sys.argv)
    await ensure_indexes()
    print(f"seeded {n} hospitals" if n else "already seeded (use --force to reseed)")


if __name__ == "__main__":
    asyncio.run(main())
