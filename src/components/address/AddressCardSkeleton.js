const AddressSkeleton = () => {
    const skeletonItems = [1, 2, 3, 4];

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 w-full">
            {skeletonItems.map((item) => (
                <div 
                    key={item} 
                    className="p-4 sm:p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4 animate-pulse shadow-xl"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="h-7 w-7 bg-slate-800 rounded-lg"></div> 
                            <div className="h-4 w-16 bg-slate-800 rounded-md"></div>   
                        </div>
                        <div className="h-5 w-16 bg-slate-800 rounded-md"></div>
                    </div>

                    <div className="space-y-2">
                        <div className="h-4 w-1/3 bg-slate-800 rounded-md"></div>
                        <div className="h-3 w-3/4 bg-slate-800/60 rounded-md"></div>
                        <div className="h-3 w-1/2 bg-slate-800/60 rounded-md"></div>
                    </div>

                    <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                        <div className="h-4 w-16 bg-slate-800 rounded-md"></div>
                        <div className="h-4 w-16 bg-slate-800 rounded-md"></div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default AddressSkeleton;