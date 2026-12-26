import json,numpy as np,warnings; warnings.filterwarnings('ignore')
from sklearn.linear_model import LogisticRegression; from sklearn.neural_network import MLPClassifier; from sklearn.metrics import roc_auc_score
R=json.load(open('rows.json')); tr=[r for r in R if r['set'] in('dev','hd')]; X=np.array([r['x'] for r in tr]);y=np.array([r['y'] for r in tr]); mu,sd=X.mean(0),X.std(0)+1e-6
P=[('dip only',[1]),('onset only',[2]),('pitch step only',[0])]
def ev(f):
    for s in('test','hf'):
        q=[r for r in R if r['set']==s]; print('   ',s,'AUC %.3f'%roc_auc_score([r['y'] for r in q],f(np.array([r['x'] for r in q]))),end='')
    print()
for n,c in P: print(n); ev(lambda A:A[:,c[0]])
for name,m in [('lr',LogisticRegression(C=1,max_iter=2000)),('mlp',MLPClassifier((16,),alpha=1,max_iter=800,early_stopping=True,random_state=0))]:
    m.fit((X-mu)/sd,y); print(name); ev(lambda A:m.predict_proba((A-mu)/sd)[:,1])
    W,b=([m.coef_.T],[m.intercept_]) if name=='lr' else (m.coefs_,m.intercepts_)
    json.dump(dict(mu=mu.tolist(),sd=sd.tolist(),W=[w.tolist() for w in W],b=[v.tolist() for v in b]),open(name+'.json','w'))
