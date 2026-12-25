mergeInto(LibraryManager.library,{
 ForestInput:function(){return window.readForest();},
 ForestStatus:function(count,state){window.showForest(count,state);}
});
