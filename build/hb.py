"""which glyphs do these words really need? Asks the system's own HarfBuzz (libharfbuzz.so.0), the shaper the browser uses too"""

import ctypes as C, ctypes.util, functools

H = C.CDLL(ctypes.util.find_library('harfbuzz') or 'libharfbuzz.so.0')
for n, r in (
    ('hb_blob_create_from_file', C.c_void_p),
    ('hb_face_create', C.c_void_p),
    ('hb_font_create', C.c_void_p),
    ('hb_buffer_create', C.c_void_p),
    ('hb_buffer_get_glyph_infos', C.c_void_p),
    ('hb_buffer_get_glyph_positions', C.c_void_p),
):
    getattr(H, n).restype = r
MSG = C.CFUNCTYPE(C.c_int, C.c_void_p, C.c_void_p, C.c_char_p, C.c_void_p)


class Font:
    def __init__(s, path):
        s.f = C.c_void_p(H.hb_font_create(C.c_void_p(H.hb_face_create(C.c_void_p(H.hb_blob_create_from_file(path.encode())), 0))))

    def steps(s, w):
        """every glyph that turns up on the way, not only the ones at the end"""
        S = set()

        def see(b, f, m, u):
            n = C.c_uint()
            i = H.hb_buffer_get_glyph_infos(C.c_void_p(b), C.byref(n))
            g = (C.c_uint32 * (n.value * 5)).from_address(i) if n.value else []
            S.update(g[k * 5] for k in range(n.value))
            return 1

        b = C.c_void_p(H.hb_buffer_create())
        t = w.encode()
        H.hb_buffer_add_utf8(b, t, len(t), 0, len(t))
        H.hb_buffer_guess_segment_properties(b)
        fn = MSG(see)
        H.hb_buffer_set_message_func(b, fn, None, None)
        H.hb_shape(s.f, b, None, 0)
        see(b.value, None, b'', None)
        H.hb_buffer_destroy(b)
        return S

    def shape(s, w):
        b = C.c_void_p(H.hb_buffer_create())
        t = w.encode()
        H.hb_buffer_add_utf8(b, t, len(t), 0, len(t))
        H.hb_buffer_guess_segment_properties(b)
        H.hb_shape(s.f, b, None, 0)
        n = C.c_uint()
        i = H.hb_buffer_get_glyph_infos(b, C.byref(n))
        p = H.hb_buffer_get_glyph_positions(b, C.byref(n))
        g = (C.c_uint32 * (n.value * 5)).from_address(i)
        q = (C.c_int32 * (n.value * 5)).from_address(p)
        r = [(g[k * 5], q[k * 5], q[k * 5 + 2], q[k * 5 + 3]) for k in range(n.value)]
        H.hb_buffer_destroy(b)
        return r
