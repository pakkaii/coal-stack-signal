"""readings.csv is kept in git compressed, as readings.csv.gz (the plain file is over GitHub's 100 MB limit).

The plain readings.csv stays on disk, ignored by git, because it is much faster to read. These helpers keep
the two in step:

  path()            the plain readings.csv, unpacked from readings.csv.gz first if it is missing or older
  write_gz(plain)   write readings.csv.gz from the plain file, byte-for-byte reproducible (no time stamp inside)
"""
import gzip
import os
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PLAIN = os.path.join(ROOT, "readings.csv")
GZ = PLAIN + ".gz"


def path():
    if os.path.exists(GZ) and (not os.path.exists(PLAIN) or os.path.getmtime(GZ) > os.path.getmtime(PLAIN)):
        tmp = PLAIN + ".tmp"
        with gzip.open(GZ, "rb") as src, open(tmp, "wb") as dst:
            shutil.copyfileobj(src, dst)
        os.replace(tmp, PLAIN)
    return PLAIN


def write_gz(plain=PLAIN):
    tmp = GZ + ".tmp"
    with open(plain, "rb") as src, open(tmp, "wb") as raw:
        with gzip.GzipFile(filename="readings.csv", mode="wb", compresslevel=9, fileobj=raw, mtime=0) as dst:
            shutil.copyfileobj(src, dst)
    os.replace(tmp, GZ)
    # the plain file must not look older than the archive made from it
    t = os.path.getmtime(GZ)
    os.utime(plain, (t, t))
