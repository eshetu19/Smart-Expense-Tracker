function Badge({variant="neutral" ,children }) {
    const variants= {
         success: "bg-income-subtle text-income",
         warning: "bg-warning-subtle text-warning",
         danger: "bg-expense-subtle text-expense",
         neutral: "bg-background text-text-secondary",
 
    }



return (
    <span
    className={
        `
        inline-flex
        items-center
        rounded-full  px-3
        py-1
        text-xs
        font-medium 

        ${variants[variant]}
        `
    }
        
                    

    >
     {children}
    </span>
)
}

export default Badge