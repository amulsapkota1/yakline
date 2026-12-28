"""Execute pure rules and a scene-construction smoke test with system Lua 5.4."""
import ctypes as c,ctypes.util
L=c.CDLL(ctypes.util.find_library("lua5.4"))
ptr=c.c_void_p
def call(name,restype,*args):
 f=getattr(L,name)
 f.restype=restype
 f.argtypes=args
 return f
s=call("luaL_newstate",ptr)()
call("luaL_openlibs",None,ptr)(s)
if call("luaL_loadfilex",c.c_int,ptr,c.c_char_p,c.c_char_p)(s,b"tests/check.lua",None) or call("lua_pcallk",c.c_int,ptr,c.c_int,c.c_int,c.c_int,ptr,ptr)(s,0,0,0,None,None):
 raise SystemExit(call("lua_tolstring",c.c_char_p,ptr,c.c_int,ptr)(s,-1,None).decode())
