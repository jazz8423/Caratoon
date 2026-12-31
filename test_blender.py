import bpy
bpy.ops.mesh.primitive_cube_add()
print("BLENDER OK | objects:", len(bpy.data.objects), "| version:", bpy.app.version_string)