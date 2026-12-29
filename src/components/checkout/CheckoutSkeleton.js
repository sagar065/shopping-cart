

const CheckoutSkeleton = () => {
    return (
        <div className="min-h-screen bg-slate-50 py-4 px-2.5 sm:px-6 lg:px-8 animate-pulse">
            <div className="max-w-3xl mx-auto space-y-4 sm:space-y-6">
                
                <div>
                    <div className="w-36 h-10 bg-slate-200 rounded-xl"></div>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                    <div className="max-w-md mx-auto h-7 bg-slate-200 rounded-full"></div>
                </div>

                <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-slate-200 space-y-3">
                    <div className="w-32 h-5 bg-slate-200 rounded"></div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2.5">
                        <div className="flex justify-between">
                            <div className="w-20 h-6 bg-slate-200 rounded-lg"></div>
                            <div className="w-16 h-6 bg-slate-200 rounded-lg"></div>
                        </div>
                        <div className="space-y-2 pt-1">
                            <div className="w-1/3 h-4 bg-slate-200 rounded"></div>
                            <div className="w-full h-4 bg-slate-200 rounded"></div>
                            <div className="w-1/2 h-4 bg-slate-200 rounded"></div>
                        </div>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="w-28 h-5 bg-slate-200 rounded"></div>
                    <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-xs border border-slate-200 flex gap-3 sm:gap-4 items-start">
                        <div className="w-20 h-24 sm:w-24 sm:h-28 bg-slate-200 rounded-xl shrink-0"></div>
                        
                        <div className="flex-1 space-y-3 py-1">
                            <div className="w-full h-4 bg-slate-200 rounded"></div>
                            <div className="w-2/3 h-4 bg-slate-200 rounded"></div>
                            <div className="flex gap-2 pt-2">
                                <div className="w-20 h-5 bg-slate-200 rounded"></div>
                                <div className="w-24 h-5 bg-slate-200 rounded"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 p-4 sm:p-5 rounded-xl border border-slate-200 space-y-3">
                    <div className="w-28 h-4 bg-slate-200 rounded"></div>
                    <div className="flex justify-between"><div className="w-24 h-3 bg-slate-200 rounded"></div><div className="w-16 h-3 bg-slate-200 rounded"></div></div>
                    <div className="flex justify-between"><div className="w-32 h-3 bg-slate-200 rounded"></div><div className="w-16 h-3 bg-slate-200 rounded"></div></div>
                    <div className="flex justify-between border-t border-slate-200 pt-3"><div className="w-28 h-4 bg-slate-200 rounded"></div><div className="w-20 h-4 bg-slate-200 rounded"></div></div>
                </div>

                <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 py-3 px-3 sm:px-6 shadow-lg z-50">
                    <div className="max-w-3xl mx-auto flex items-center justify-between">
                        <div className="space-y-1">
                            <div className="w-16 h-3 bg-slate-200 rounded"></div>
                            <div className="w-24 h-6 bg-slate-200 rounded"></div>
                        </div>
                        <div className="w-32 h-10 bg-slate-200 rounded-xl"></div>
                    </div>
                </div>

            </div>
        </div>
    )
}

export default CheckoutSkeleton