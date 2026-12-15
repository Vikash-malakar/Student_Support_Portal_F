import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DEPARTMENTS } from '../../utils/constants.js';
import { queryService } from '../../services/queryService.js';
import { Clock, Shield, ArrowRight, Mail, User, Building2 } from 'lucide-react';

export default function DepartmentsInfoPage({ setView }) {
  const [departmentsList, setDepartmentsList] = useState(DEPARTMENTS);

  useEffect(() => {
    let mounted = true;
    queryService
      .getPublicDepartments()
      .then((list) => {
        if (mounted && Array.isArray(list) && list.length > 0) {
          const active = list.filter((d) => d.isActive !== false);
          if (active.length > 0) {
            setDepartmentsList(active);
          }
        }
      })
      .catch(() => {
        // Keep constants fallback when offline
      });
    return () => {
      mounted = false;
    };
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 py-12 px-4 sm:px-6 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* Header Section */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-xs font-bold tracking-wide uppercase mb-4"
          >
            <Building2 size={14} />
            Institutional Directory
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight"
          >
            Departments & Response SLAs
          </motion.h1>
          <motion.p 
             initial={{ opacity: 0, y: 10 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.5, delay: 0.2 }}
             className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl mx-auto"
          >
            Every departmental grievance is tracked with an enforceable Service Level Agreement.
            If a query is unaddressed past its SLA, it auto-flags for Directorate intervention.
          </motion.p>
        </div>

        {/* Departments Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 xl:gap-8"
        >
          {departmentsList.map((dept) => (
            <motion.div
              variants={itemVariants}
              key={dept.id}
              className="group bg-white border border-slate-200 rounded-3xl p-6 hover:border-blue-200 hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-[11px] font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg tracking-wider">
                    {dept.id}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm shadow-emerald-900/5">
                    <Clock size={14} className="text-emerald-600" />
                    <span>{dept.slaHours}h Target SLA</span>
                  </span>
                </div>

                <div className="mb-4">
                  <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {dept.name}
                  </h3>
                </div>
                
                <p className="text-sm text-slate-500 leading-relaxed mb-6 line-clamp-3">
                  {dept.description}
                </p>

                <div className="space-y-3 bg-slate-50 rounded-2xl p-4 text-sm text-slate-600 border border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
                      <User size={14} />
                    </div>
                    <div>
                       <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-none mb-1">In-charge</p>
                       <p className="font-bold text-slate-900 leading-none">{dept.head}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                     <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-400 shadow-sm">
                       <Mail size={14} />
                     </div>
                     <div>
                       <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 leading-none mb-1">Contact</p>
                       <p className="font-medium text-slate-600 leading-none truncate max-w-[150px] sm:max-w-full">{dept.email}</p>
                     </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-slate-100">
                <button
                  onClick={() => setView('student-wizard')}
                  className="w-full py-3 rounded-xl bg-white border-2 border-slate-200 text-slate-700 font-bold text-sm hover:border-blue-600 hover:bg-blue-600 hover:text-white hover:shadow-md transition-all flex items-center justify-center gap-2 group/btn"
                >
                  <span>Submit Ticket to {dept.shortName}</span>
                  <ArrowRight size={16} className="transition-transform group-hover/btn:translate-x-1" />
                </button>
              </div>
            </motion.div>
          ))}

          {/* Director Office Special Card */}
          <motion.div 
            variants={itemVariants}
            className="group relative overflow-hidden bg-rose-50 border border-rose-200 rounded-3xl p-6 flex flex-col justify-between hover:shadow-xl hover:shadow-rose-900/10 transition-all duration-300 md:col-span-2 lg:col-span-1"
          >
            {/* Background Decoration */}
            <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-rose-100/50 blur-3xl pointer-events-none" />
            
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-5">
                <span className="font-mono text-[11px] font-bold text-rose-700 bg-rose-100 px-3 py-1.5 rounded-lg tracking-wider shadow-sm shadow-rose-900/5">
                  DIRECTOR
                </span>
                <span className="text-[11px] font-bold text-rose-700 bg-white border border-rose-100 px-3 py-1.5 rounded-lg flex items-center gap-1.5 shadow-sm shadow-rose-900/5">
                  <Shield size={14} className="text-rose-500" />
                  <span>Confidential Channel</span>
                </span>
              </div>

              <div className="mb-4">
                 <h3 className="text-xl font-bold text-rose-950 group-hover:text-rose-700 transition-colors">
                   Central Directorate
                 </h3>
              </div>
              
              <p className="text-sm text-rose-800/80 leading-relaxed mb-6">
                Direct escalation channel to the College Director and executive management. Strictly bypasses teachers and department reviews for sensitive issues.
              </p>

              <div className="space-y-3 bg-white/60 backdrop-blur-sm rounded-2xl p-4 text-sm text-rose-900 border border-rose-100/50">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-rose-400 shadow-sm border border-rose-50">
                    <User size={14} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-rose-500 leading-none mb-1">Authority</p>
                    <p className="font-bold text-rose-950 leading-none">Office of the Director</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-rose-400 shadow-sm border border-rose-50">
                    <Mail size={14} />
                  </div>
                  <div>
                     <p className="text-[10px] font-bold uppercase tracking-wider text-rose-500 leading-none mb-1">Direct Email</p>
                     <p className="font-medium text-rose-800 leading-none">director@cybrom.edu</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative z-10 mt-6 pt-6 border-t border-rose-200/60">
              <button
                onClick={() => setView('student-wizard')}
                className="w-full py-3 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 hover:shadow-lg hover:shadow-rose-600/20 transition-all flex items-center justify-center gap-2 group/btn"
              >
                <span>Register Director Grievance</span>
                <ArrowRight size={16} className="transition-transform group-hover/btn:translate-x-1" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}