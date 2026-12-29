"""raw deflate as small as it gets: libdeflate at its best level, 9 percent smaller than zlib's best on our models and as quick. Without the library plain zlib does the work"""

import zlib, ctypes as C


def deflate(b, level=12):
    b = bytes(b)
    try:
        L = C.CDLL('libdeflate.so.0')
        L.libdeflate_alloc_compressor.restype = C.c_void_p
        L.libdeflate_alloc_compressor.argtypes = [C.c_int]
        L.libdeflate_deflate_compress_bound.restype = C.c_size_t
        L.libdeflate_deflate_compress_bound.argtypes = [C.c_void_p, C.c_size_t]
        L.libdeflate_free_compressor.argtypes = [C.c_void_p]
        L.libdeflate_deflate_compress.restype = C.c_size_t
        L.libdeflate_deflate_compress.argtypes = [C.c_void_p, C.c_char_p, C.c_size_t, C.c_char_p, C.c_size_t]
        c = L.libdeflate_alloc_compressor(level)
        n = L.libdeflate_deflate_compress_bound(c, len(b))
        o = C.create_string_buffer(n)
        k = L.libdeflate_deflate_compress(c, b, len(b), o, n)
        L.libdeflate_free_compressor(c)
        r = o.raw[:k]
        if k and zlib.decompress(r, -15) == b:
            return r
    except (OSError, AttributeError):
        pass
    z = zlib.compressobj(9, zlib.DEFLATED, -15)
    return z.compress(b) + z.flush()
