import zipfile,sys,json; sys.path.insert(0,sys.argv[1]); from remote_zip import RF
z=zipfile.ZipFile(RF()); L=[(i.filename,i.file_size,i.header_offset,i.compress_size,i.compress_type) for i in z.infolist() if '__MACOSX' not in i.filename]
json.dump(L,open(sys.argv[2],'w')); print(len(L)); 
import collections; print(collections.Counter(x[0].rsplit('.',1)[-1][:12] for x in L).most_common(12))
for x in L[:60]: print(x)
